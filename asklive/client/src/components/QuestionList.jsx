import QuestionCard from "./QuestionCard.jsx";

export default function QuestionList(props) {
  const sorted = [...props.questions].sort((first, second) => {
    if (first.isAnswered !== second.isAnswered) {
      return first.isAnswered ? 1 : -1;
    }
    return second.upvoteCount - first.upvoteCount;
  });

  if (sorted.length === 0) {
    return <p>No questions yet.</p>;
  }

  return (
    <div className="question-list">
      {sorted.map((question) => (
        <QuestionCard key={question.id} question={question} {...props} />
      ))}
    </div>
  );
}
