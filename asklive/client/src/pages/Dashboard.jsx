import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadEvents() {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/api/events/mine");
      setEvents(data.events);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  async function createEvent(event) {
    event.preventDefault();
    setError("");
    try {
      const data = await apiFetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      setTitle("");
      navigate(`/events/${data.event.id}`);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function closeEvent(eventId) {
    setError("");
    try {
      await apiFetch(`/api/events/${eventId}/close`, { method: "PATCH" });
      await loadEvents();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <main className="page dashboard-page">
      <section className="dashboard-hero">
        <div>
          <span className="eyebrow">Live event workspace</span>
          <h1>Welcome back, {user.name}</h1>
          <p>
            {user.role === "host"
              ? "Create a seminar, collect questions, and run audience polls."
              : "Discover live seminars and join the conversation."}
          </p>
        </div>
        {user.role === "audience" && (
          <Link className="hero-action" to="/join">
            <span className="action-icon" aria-hidden="true">+</span>
            Join an event
          </Link>
        )}
      </section>

      {error && <p className="error" role="alert">{error}</p>}
      {user.role === "host" && (
        <form className="card create-event-card" onSubmit={createEvent}>
          <div>
            <span className="eyebrow">New session</span>
            <h2>Create an event</h2>
          </div>
          <div className="create-event-fields">
            <label>
              Event title
              <input
                value={title}
                maxLength="120"
                placeholder="e.g. React seminar"
                onChange={(event) => setTitle(event.target.value)}
                required
              />
            </label>
            <button type="submit">Create event</button>
          </div>
        </form>
      )}
      <div className="section-heading">
        <div>
          <span className="eyebrow">Your workspace</span>
          <h2>{user.role === "host" ? "Your events" : "Joined events"}</h2>
        </div>
        <span className="event-count">{events.length} event{events.length === 1 ? "" : "s"}</span>
      </div>
      {loading && (
        <div className="event-grid" aria-label="Loading events">
          <div className="card skeleton-card" />
          <div className="card skeleton-card" />
        </div>
      )}
      {!loading && events.length === 0 && (
        <div className="empty-state card">
          <div className="empty-icon" aria-hidden="true">◎</div>
          <h2>No events yet</h2>
          <p>
            {user.role === "host"
              ? "Create your first event to start collecting questions."
              : "Join an event with its 6-character code."}
          </p>
        </div>
      )}
      <div className="event-grid">
        {events.map((event) => (
          <article className="event-card card" key={event.id}>
            <div className="event-card-top">
              <span className={event.isActive ? "status-dot active" : "status-dot"}>
                {event.isActive ? "Live" : "Closed"}
              </span>
              <span className="event-code">{event.code}</span>
            </div>
            <h2>{event.title}</h2>
            <p className="event-card-meta">
              {event.participants?.length || 0} participant{event.participants?.length === 1 ? "" : "s"}
            </p>
            <div className="event-card-actions">
              <Link className="event-open-link" to={`/events/${event.id}`}>
                Open <span aria-hidden="true">→</span>
              </Link>
              {user.role === "host" && event.isActive && (
                <button
                  type="button"
                  className="danger-button"
                  onClick={() => closeEvent(event.id)}
                >
                  Close
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
