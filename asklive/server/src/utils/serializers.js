export function serializeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export function serializeEvent(event, currentUser) {
  const host = event.host;
  const participants = event.participants || [];
  const currentUserId = currentUser ? currentUser._id.toString() : null;

  return {
    id: event._id.toString(),
    title: event.title,
    code: event.code,
    host: host && host.name
      ? serializeUser(host)
      : { id: host.toString() },
    participants: participants.map((participant) => (
      participant && participant.name
        ? serializeUser(participant)
        : { id: participant.toString() }
    )),
    isActive: event.isActive,
    createdAt: event.createdAt,
    updatedAt: event.updatedAt,
    isMine: Boolean(
      currentUserId
      && host
      && host._id
      && host._id.toString() === currentUserId,
    ),
  };
}

export function serializeQuestion(question, currentUser, includePerUserFlags = true) {
  const upvotes = question.upvotes || [];
  const result = {
    id: question._id.toString(),
    event: question.event._id
      ? question.event._id.toString()
      : question.event.toString(),
    text: question.text,
    isAnonymous: question.isAnonymous,
    isAnswered: question.isAnswered,
    upvoteCount: upvotes.length,
    createdAt: question.createdAt,
    updatedAt: question.updatedAt,
  };

  if (!question.isAnonymous) {
    const author = question.author;
    result.author = author && author.name
      ? serializeUser(author)
      : { id: author.toString() };
  }

  if (includePerUserFlags && currentUser) {
    const currentUserId = currentUser._id.toString();
    result.hasUpvoted = upvotes.some(
      (userId) => userId.toString() === currentUserId,
    );
    result.isMine = question.author
      && question.author._id
      ? question.author._id.toString() === currentUserId
      : question.author
        ? question.author.toString() === currentUserId
        : false;
  }

  return result;
}

export function serializePoll(poll, currentUser, includePerUserFlags = true) {
  const totalVotes = poll.options.reduce(
    (total, option) => total + option.votes,
    0,
  );

  const result = {
    id: poll._id.toString(),
    event: poll.event._id
      ? poll.event._id.toString()
      : poll.event.toString(),
    question: poll.question,
    options: poll.options.map((option) => ({
      text: option.text,
      votes: option.votes,
    })),
    totalVotes,
    isOpen: poll.isOpen,
    createdAt: poll.createdAt,
    updatedAt: poll.updatedAt,
  };

  if (includePerUserFlags && currentUser) {
    result.hasVoted = poll.voters.some(
      (voterId) => voterId.toString() === currentUser._id.toString(),
    );
  }

  return result;
}

