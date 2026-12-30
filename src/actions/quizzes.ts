"use server";

import { revalidatePath } from "next/cache";
import { validId, validSubmission } from "@/lib/quiz";
import { requireUser } from "@/lib/supabase/server";

export async function submitQuiz(
  quizId: string,
  attemptId: string,
  answers: Record<string, string>,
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
  revalidatePath(`/quizzes/${quizId}`);
  return "";
}
