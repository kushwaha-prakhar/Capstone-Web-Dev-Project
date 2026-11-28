import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useEvent } from "../context/EventContext.jsx";
import { apiFetch } from "../api/client.js";
import QuestionForm from "../components/QuestionForm.jsx";
import QuestionList from "../components/QuestionList.jsx";
import PollForm from "../components/PollForm.jsx";
import PollCard from "../components/PollCard.jsx";
import KeywordPanel from "../components/KeywordPanel.jsx";

export default function EventRoom() {
  const { eventId } = useParams();
  const { user } = useAuth();
  const { event, questions, polls, loading, error, loadEvent, joinSocketRoom } = useEvent();
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    loadEvent(eventId);
    joinSocketRoom(eventId);
  }, [eventId]);

  const canManage = Boolean(
    event && (user.role === "admin" || event.host.id === user.id),
  );

  async function upvote(questionId) {
    setActionError("");
    try {
      await apiFetch(`/api/questions/${questionId}/upvote`, { method: "POST" });
    } catch (requestError) {
      setActionError(requestError.message);
    }
  }

  async function answer(questionId) {
    setActionError("");
    try {
      await apiFetch(`/api/questions/${questionId}/answer`, { method: "PATCH" });
    } catch (requestError) {
      setActionError(requestError.message);
    }
  }

  async function deleteQuestion(questionId) {
    setActionError("");
    try {
      await apiFetch(`/api/questions/${questionId}`, { method: "DELETE" });
    } catch (requestError) {
      setActionError(requestError.message);
    }
  }

  async function vote(pollId, optionIndex) {
    setActionError("");
    try {
      await apiFetch(`/api/polls/${pollId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ optionIndex }),
      });
    } catch (requestError) {
      setActionError(requestError.message);
    }
  }

  async function closePoll(pollId) {
    setActionError("");
    try {
      await apiFetch(`/api/polls/${pollId}/close`, { method: "PATCH" });
    } catch (requestError) {
      setActionError(requestError.message);
    }
  }

  async function closeEvent() {
    setActionError("");
    try {
      await apiFetch(`/api/events/${eventId}/close`, { method: "PATCH" });
    } catch (requestError) {
      setActionError(requestError.message);
    }
  }

  if (loading) return <main className="page"><p>Loading event...</p></main>;
  if (error) return <main className="page"><p className="error" role="alert">{error}</p></main>;
  if (!event) return <main className="page"><p>Event not found.</p></main>;

  return (
    <main className="event-room page">
      <header className="event-header">
        <div>
          <h1>{event.title}</h1>
          <p>Code: <strong>{event.code}</strong></p>
        </div>
        {canManage && event.isActive && (
          <button type="button" onClick={closeEvent}>Close event</button>
        )}
        {!event.isActive && <span className="closed-badge">Event closed</span>}
      </header>

      {(actionError) && <p className="error" role="alert">{actionError}</p>}
      <div className="event-layout">
        <section>
          {event.isActive && user.role === "audience" && (
            <QuestionForm eventId={eventId} />
          )}
          <h2>Questions</h2>
          <QuestionList
            questions={questions}
            canUpvote={user.role === "audience" && event.isActive}
            canManage={canManage}
            onUpvote={upvote}
            onAnswer={answer}
            onDelete={deleteQuestion}
          />
        </section>

        <aside>
          {canManage && event.isActive && (
            <PollForm eventId={eventId} />
          )}
          <h2>Polls</h2>
          {polls.length === 0 && <p>No polls yet.</p>}
          {polls.map((poll) => (
            <PollCard
              key={poll.id}
              poll={poll}
              canVote={user.role === "audience" && event.isActive}
              onVote={vote}
              onClose={canManage ? closePoll : null}
            />
          ))}
          <KeywordPanel questions={questions} />
        </aside>
      </div>
    </main>
  );
}
