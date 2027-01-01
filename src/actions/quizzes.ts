"use server";

import { revalidatePath } from "next/cache";
import { validId, validSubmission, type QuizAnswer } from "@/lib/quiz";
import { requireUser } from "@/lib/supabase/server";

export async function submitQuiz(
  quizId: string,
  attemptId: string,
  answers: Record<string, QuizAnswer>,
  duration: number,
): Promise<string> {
  const { client } = await requireUser();
  if (!validId(quizId) || !validId(attemptId) || !validSubmission(answers, duration)) {
    return "Data jawaban tidak valid. Muat ulang kuis dan coba lagi.";
  }
  const { data, error } = await client.rpc("submit_quiz", {
    p_quiz_id: quizId, p_attempt_id: attemptId,
    p_answers: answers, p_duration_seconds: duration,
  });
  if (error?.code === "22023") return "Soal atau pilihan sudah berubah. Muat ulang kuis.";
  if (error?.code === "42501") return "Kuis ini sudah tidak tersedia.";
  if (error || data !== attemptId) return "Pengumpulan belum dapat dikonfirmasi. Coba kirim lagi.";
  revalidatePath("/dashboard");
  revalidatePath("/profile");
  revalidatePath("/placement");
  revalidatePath("/review");
  revalidatePath(`/quizzes/${quizId}`);
  return "";
}

export async function checkPair(quizId: string, questionId: string, word: string, meaning: string) {
  if (![quizId, questionId, word, meaning].every(validId)) return null;
  const { client } = await requireUser();
  const { data, error } = await client.rpc("check_quiz_pair", {
    p_quiz_id: quizId, p_question_id: questionId, p_word: word, p_meaning: meaning,
  });
  return error || typeof data !== "boolean" ? null : data;
}

export async function submitReview(source: string, session: string, answers: Record<string, QuizAnswer>) {
  const { client } = await requireUser();
  if (!validId(source) || !validId(session) || !validSubmission(answers, 0) || Object.keys(answers).length > 5) {
    return "Jawaban tidak valid. Muat ulang sesi.";
  }
  const { data, error } = await client.rpc("submit_review", {
    p_attempt: source, p_session: session, p_answers: answers,
  });
  if (error || data !== session) return "Sesi belum tersimpan. Coba lagi atau muat ulang daftar soal.";
  revalidatePath("/dashboard");
  revalidatePath("/review");
  return "";
}
