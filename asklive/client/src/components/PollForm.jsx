import { useState } from "react";

export default function PollForm({ eventId, onCreated }) {
  const [question, setQuestion] = useState("");
  const [optionText, setOptionText] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [error, setError] = useState("");

  function updateOption(index, value) {
    setOptions((current) => current.map((option, optionIndex) => (
      optionIndex === index ? value : option
    )));
  }

  function addOption() {
    if (options.length < 6) {
      setOptions((current) => [...current, ""]);
    }
  }

  async function submit(event) {
    event.preventDefault();
    setError("");

    try {
      const token = localStorage.getItem("asklive.accessToken");
      const response = await fetch(`/api/events/${eventId}/polls`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          question,
          options: options.map((option) => option.trim()),
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to create poll");
      }

      setQuestion("");
      setOptions(["", ""]);
      setOptionText("");
      onCreated?.(data.poll);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <form className="card poll-form" onSubmit={submit}>
      <h3>Create poll</h3>
      {error && <p className="error" role="alert">{error}</p>}
      <label>
        Question
        <input
          value={question}
          maxLength="300"
          onChange={(event) => setQuestion(event.target.value)}
          required
        />
      </label>
      {options.map((option, index) => (
        <label key={index}>
          Option {index + 1}
          <input
            value={option}
            maxLength="150"
            onChange={(event) => updateOption(index, event.target.value)}
            required
          />
        </label>
      ))}
      {options.length < 6 && (
        <button type="button" onClick={addOption}>Add option</button>
      )}
      <button type="submit">Create poll</button>
    </form>
  );
}
