import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { createSocket, getAccessToken } from "../socket/socket.js";

const EventContext = createContext(null);

export function EventProvider({ children }) {
  const [event, setEvent] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const socketRef = useRef(null);
  const eventIdRef = useRef(null);

  async function loadEvent(eventId) {
    setLoading(true);
    setError("");

    try {
      const token = getAccessToken();
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const [eventResponse, questionResponse, pollResponse] = await Promise.all([
        fetch(`/api/events/${eventId}`, { headers }),
        fetch(`/api/events/${eventId}/questions`, { headers }),
        fetch(`/api/events/${eventId}/polls`, { headers }),
      ]);

      if (!eventResponse.ok || !questionResponse.ok || !pollResponse.ok) {
        throw new Error("Unable to load event");
      }

      const eventData = await eventResponse.json();
      const questionData = await questionResponse.json();
      const pollData = await pollResponse.json();
      setEvent(eventData.event);
      setQuestions(questionData.questions);
      setPolls(pollData.polls);
      eventIdRef.current = eventId;
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const socket = createSocket();
    socketRef.current = socket;

    const onQuestionNew = ({ question }) => {
      setQuestions((current) => {
        if (current.some((item) => item.id === question.id)) {
          return current;
        }
        return [...current, question];
      });
    };

    const onQuestionUpdated = ({ question }) => {
      setQuestions((current) => current.map((item) => (
        item.id === question.id
          ? { ...item, ...question }
          : item
      )));
    };

    const onQuestionDeleted = ({ id }) => {
      setQuestions((current) => current.filter((item) => item.id !== id));
    };

    const onEventClosed = ({ event: closedEvent }) => {
      setEvent(closedEvent);
    };

    const onPollNew = ({ poll }) => {
      setPolls((current) => {
        if (current.some((item) => item.id === poll.id)) {
          return current;
        }
        return [poll, ...current];
      });
    };

    const onPollUpdated = ({ poll }) => {
      setPolls((current) => current.map((item) => (
        item.id === poll.id
          ? { ...item, ...poll }
          : item
      )));
    };

    socket.on("question:new", onQuestionNew);
    socket.on("question:updated", onQuestionUpdated);
    socket.on("question:deleted", onQuestionDeleted);
    socket.on("event:closed", onEventClosed);
    socket.on("poll:new", onPollNew);
    socket.on("poll:updated", onPollUpdated);

    socket.on("connect", () => {
      if (eventIdRef.current) {
        socket.emit("event:join", eventIdRef.current);
        loadEvent(eventIdRef.current);
      }
    });

    return () => {
      socket.off("question:new", onQuestionNew);
      socket.off("question:updated", onQuestionUpdated);
      socket.off("question:deleted", onQuestionDeleted);
      socket.off("event:closed", onEventClosed);
      socket.off("poll:new", onPollNew);
      socket.off("poll:updated", onPollUpdated);
      socket.disconnect();
    };
  }, []);

  function joinSocketRoom(eventId) {
    eventIdRef.current = eventId;
    if (socketRef.current?.connected) {
      socketRef.current.emit("event:join", eventId);
    }
  }

  const value = {
    event,
    questions,
    polls,
    loading,
    error,
    loadEvent,
    joinSocketRoom,
  };

  return (
    <EventContext.Provider value={value}>
      {children}
    </EventContext.Provider>
  );
}

export function useEvent() {
  return useContext(EventContext);
}
