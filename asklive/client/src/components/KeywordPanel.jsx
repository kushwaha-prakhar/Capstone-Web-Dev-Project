import { useMemo } from "react";
import { getTopKeywords } from "../utils/keywords.js";

export default function KeywordPanel({ questions }) {
  const keywords = useMemo(
    () => getTopKeywords(questions),
    [questions],
  );

  return (
    <aside className="card keyword-panel">
      <h2>Top keywords</h2>
      {keywords.length === 0 ? (
        <p>No keywords yet.</p>
      ) : (
        <div className="keyword-tags">
          {keywords.map(({ word, count }) => (
            <span className="keyword-tag" key={word}>
              {word} <b>{count}</b>
            </span>
          ))}
        </div>
      )}
    </aside>
  );
}
