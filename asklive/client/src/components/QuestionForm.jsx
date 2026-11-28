import { useState } from "react";
import { apiFetch } from "../api/client.js";

export default function QuestionForm({ eventId, onCreated }) {
  const [text, setText] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      const data = await apiFetch(`/api/events/${eventId}/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, isAnonymous }),
      });
      setText("");
      setIsAnonymous(false);
      onCreated?.(data.question);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <form className="card question-form" onSubmit={submit}>
      <h2>Ask a question</h2>
      {error && <p className="error" role="alert">{error}</p>}
      <label>
        Question
        <textarea
          value={text}
          maxLength="300"
          onChange={(event) => setText(event.target.value)}
          required
        />
      </label>
      <label>
        <input
          type="checkbox"
          checked={isAnonymous}
          onChange={(event) => setIsAnonymous(event.target.checked)}
        />
        Ask anonymously
      </label>
      <button type="submit">Post question</button>
    </form>
  );
}
