type Entry = { id: string; word: string };
type Segment = { text: string; id?: string };

export function lessonMatcher(words: Entry[]) {
  const ids = new Map(words.map(({ word, id }) => [word.trim().toLowerCase(), id]));
  const terms = [...ids.keys()].filter(Boolean).sort((a, b) => b.length - a.length)
    .map(term => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  // Quotes can surround a word, but apostrophes inside contractions join letters.
  const letter = String.raw`[\p{L}\p{M}\p{N}_]`;
  const pattern = new RegExp(
    `(?<!${letter}['’]?)(?:${terms.join("|")})(?!['’]?${letter})`, "giu",
  );

  return (text: string): Segment[] => {
    if (!terms.length) return [{ text }];
    const parts: Segment[] = [];
    let offset = 0;
    for (const match of text.matchAll(pattern)) {
      if (match.index > offset) parts.push({ text: text.slice(offset, match.index) });
      parts.push({ text: match[0], id: ids.get(match[0].toLowerCase()) });
      offset = match.index + match[0].length;
    }
    if (offset < text.length) parts.push({ text: text.slice(offset) });
    return parts;
  };
}
