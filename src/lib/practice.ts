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

// The original mixed-language quiz has Indonesian choices too. Only the
// placement and the seven seeded CEFR quizzes use English for every choice.
export function englishChoices(quizId: string) {
  return quizId === placementId || /^ce00000[2-8]-0000-4000-8000-000000000002$/.test(quizId);
}
