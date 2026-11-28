export default function QuestionCard({
  question,
  canUpvote,
  canManage,
  onUpvote,
  onAnswer,
  onDelete,
}) {
  return (
    <article className={question.isAnswered ? "question-card answered" : "question-card"}>
      {question.isAnswered && <span className="answered-badge">Answered</span>}
      <p>{question.text}</p>
      {!question.isAnonymous && question.author && (
        <small>Asked by {question.author.name}</small>
      )}
      {question.isAnonymous && <small>Anonymous</small>}
      <div className="question-actions">
        {canUpvote && (
          <button
            type="button"
            className={question.hasUpvoted ? "upvote-button active" : "upvote-button"}
            aria-label={question.hasUpvoted ? "Remove upvote" : "Upvote"}
            onClick={() => onUpvote(question.id)}
          >
            <span aria-hidden="true">▲</span>
            <strong>{question.upvoteCount}</strong>
          </button>
        )}
        {!canUpvote && (
          <span className="upvote-count-static">
            <span aria-hidden="true">▲</span> {question.upvoteCount}
          </span>
        )}
        {canManage && !question.isAnswered && (
          <button type="button" onClick={() => onAnswer(question.id)}>
            Mark answered
          </button>
        )}
        {canManage && (
          <button type="button" onClick={() => onDelete(question.id)}>
            Delete
          </button>
        )}
      </div>
    </article>
  );
}
