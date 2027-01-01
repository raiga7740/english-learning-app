export const placementId = "a1000000-0000-4000-8000-000000000040";

export function recommendation(score: number, savedCourse?: string) {
  if (savedCourse === "past-experiences" || (!savedCourse && score >= 90)) return {
    index: 0, course: "past-experiences", level: "A2",
    reason: "Kamu sudah menguasai contoh percakapan di tes ini. Coba ceritakan kegiatan akhir pekanmu dalam bentuk lampau.",
  };
  if (score >= 80) return {
    index: 2, course: "first-conversations", level: "A1",
    reason: "Kamu menjawab hampir semua soal dengan benar. Coba lengkapi percakapan dengan ungkapan penutup.",
  };
  if (score >= 50) return {
    index: 1, course: "first-conversations", level: "A1",
    reason: "Setidaknya separuh jawabanmu benar. Latih kalimat pendek untuk bercerita tentang dirimu.",
  };
  return {
    index: 0, course: "first-conversations", level: "A1",
    reason: "Mulailah dari sapaan sehari-hari agar kamu lebih nyaman membuka percakapan.",
  };
}

type Mistake = { attempt_id: string; quiz_id: string; title: string; question_id: string };
type ReviewWord = { id: string; state: string; quality: number | null };

export function reviewQueue({ questions, words }: { questions: Mistake[]; words: ReviewWord[] }) {
  const difficult = words.filter(word => word.state === "due" || word.quality === 1 || word.quality === 3);
  return {
    questions: Array.from(new Map(questions.map(row => [row.question_id, row])).values()),
    wordIds: new Set(difficult.map(word => word.id)),
  };
}

// Use seed IDs rather than position: review sessions only contain a subset.
const englishConversationChoices = new Set([
  "a1000000-0000-4000-8000-000000000031",
  "a1000000-0000-4000-8000-000000000033",
  "a1000000-0000-4000-8000-000000000034",
  "a1000000-0000-4000-8000-000000000035",
]);

export function englishChoices(quizId: string, questionId?: string) {
  if (quizId === "a1000000-0000-4000-8000-000000000021") {
    return englishConversationChoices.has(questionId ?? "");
  }
  return quizId === placementId || quizId === "a1000000-0000-4000-8000-000000000022"
    || /^ce0000(?:0[2-9]|1[0-2])-0000-4000-8000-000000000002$/.test(quizId);
}

const englishQuotes = new Set([
  "a1000000-0000-4000-8000-000000000032",
  "a1000000-0000-4000-8000-000000000033",
  "ce000001-0000-4000-8000-000000000106",
  "ce000001-0000-4000-8000-000000000108",
]);

export function promptLanguage(questionId: string) {
  if (/^a2000000-0000-4000-8000-0000000000(0[789]|10)$/.test(questionId)) return "en";
  return englishQuotes.has(questionId) ? "mixed" : "id";
}
