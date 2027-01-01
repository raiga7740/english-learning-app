export function normalizeWords(text: string) {
  return text.toLowerCase().replace(/[’‘]/g, "'").match(/[a-z0-9]+(?:'[a-z0-9]+)*/g) ?? [];
}

// Count each recognized word once, including repetitions in the example.
export function matchSentence(sentence: string, transcript: string) {
  const target = normalizeWords(sentence);
  const heard = new Map<string, number>();
  for (const word of normalizeWords(transcript)) {
    heard.set(word, (heard.get(word) ?? 0) + 1);
  }
  const missing = target.filter(word => {
    const count = heard.get(word) ?? 0;
    if (!count) return true;
    heard.set(word, count - 1);
    return false;
  });
  return { total: target.length, matched: target.length - missing.length, missing };
}
