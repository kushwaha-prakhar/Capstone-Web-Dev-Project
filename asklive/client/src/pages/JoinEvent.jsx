import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../api/client.js";

export default function JoinEvent() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      const data = await apiFetch("/api/events/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      navigate(`/events/${data.event.id}`);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <main className="auth-page join-page">
      <form className="card auth-form join-form" onSubmit={submit}>
        <span className="join-icon" aria-hidden="true">#</span>
        <span className="eyebrow">Audience access</span>
        <h1>Join an event</h1>
        {error && <p className="error" role="alert">{error}</p>}
        <label>Event code<input value={code} maxLength="6" onChange={(event) => setCode(event.target.value.toUpperCase())} required /></label>
        <button type="submit">Join</button>
      </form>
    </main>
  );
}
