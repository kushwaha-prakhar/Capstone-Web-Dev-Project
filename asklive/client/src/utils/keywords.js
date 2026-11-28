const STOP_WORDS = new Set([
  "the", "is", "and", "what", "how", "are", "was", "were", "with", "for",
  "from", "this", "that", "have", "has", "can", "could", "would", "should",
  "about", "your", "you", "they", "their", "our", "will", "not", "but",
]);

export function getTopKeywords(questions, limit = 10) {
  const text = questions
    .map((question) => question.text)
    .join(" ")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ");

  const counts = Object.create(null);

  for (const word of text.split(/\s+/)) {
    if (word.length < 3 || STOP_WORDS.has(word)) {
      continue;
    }
    counts[word] = (counts[word] || 0) + 1;
  }

  return Object.entries(counts)
    .sort((first, second) => second[1] - first[1] || first[0].localeCompare(second[0]))
    .slice(0, limit)
    .map(([word, count]) => ({ word, count }));
}
