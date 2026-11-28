import PollBar from "./PollBar.jsx";

export default function PollCard({ poll, canVote, onVote, onClose }) {
  return (
    <article className="poll-card">
      <h3>{poll.question}</h3>
      {!poll.isOpen && <span className="closed-badge">Closed</span>}

      <div className="poll-options">
        {poll.options.map((option, index) => (
          <div key={`${poll.id}-${index}`}>
            <PollBar
              text={option.text}
              votes={option.votes}
              totalVotes={poll.totalVotes}
            />
            {canVote && poll.isOpen && !poll.hasVoted && (
              <button type="button" onClick={() => onVote(poll.id, index)}>
                Vote
              </button>
            )}
          </div>
        ))}
      </div>

      {poll.hasVoted && <p>You have voted in this poll.</p>}
      {onClose && poll.isOpen && (
        <button type="button" onClick={() => onClose(poll.id)}>
          Close poll
        </button>
      )}
    </article>
  );
}
