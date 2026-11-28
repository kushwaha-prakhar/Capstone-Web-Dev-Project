export default function PollBar({ text, votes, totalVotes }) {
  const percentage = totalVotes === 0
    ? 0
    : Math.round((votes / totalVotes) * 100);

  return (
    <div className="poll-option">
      <div className="poll-option-label">
        <span>{text}</span>
        <span>{votes} ({percentage}%)</span>
      </div>
      <div className="poll-bar">
        <div
          className="poll-bar-fill"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
