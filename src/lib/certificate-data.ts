import "server-only";
import { requireUser } from "./supabase/server";
import { levelLabel, levelProgress, type ActiveLevel } from "./levels";
import { certificateSummary, quizStats, type QuizResult } from "./certificate";

export async function getCertificate(code: ActiveLevel) {
  const { client, user } = await requireUser();
  // Count all published lessons, including those without a progress row.
  const catalog = await client.from("courses").select("id,lessons(count)", { count: "exact" })
    .eq("is_published", true).eq("level", code).eq("lessons.is_published", true);
  if (catalog.error || catalog.count !== catalog.data.length) throw new Error("Daftar kursus belum dapat dimuat.");
  const ids = catalog.data.map(course => course.id);
  const progress = ids.length ? await client.from("lesson_progress")
    .select("lesson_id,completed_at,lessons!inner(course_id)")
    .eq("user_id", user.id).eq("status", "completed").eq("lessons.is_published", true)
    .in("lessons.course_id", ids).order("completed_at", { ascending: false, nullsFirst: false })
    .overrideTypes<{ lesson_id: string; completed_at: string | null; lessons: { course_id: string } }[], { merge: false }>()
    : null;
  if (progress?.error) throw new Error("Progres materi belum dapat dimuat.");
  const completed = progress?.data ?? [];
  const level = levelProgress(catalog.data.map(course => ({
    level: code,
    total: course.lessons[0].count,
    completed: completed.filter(row => row.lessons.course_id === course.id).length,
  }))).find(item => item.code === code)!;
  if (!level.complete) return { level, summary: null };

  async function readAttempts() {
    const attempts: QuizResult[] = [];
    const size = 500;
    for (let start = 0; ; start += size) {
      const { data, error } = await client.from("quiz_attempts")
        .select("quiz_id,is_passed,score_percent,quizzes!inner(course_id)")
        .eq("user_id", user.id).not("submitted_at", "is", null)
        .eq("quizzes.is_published", true).neq("quizzes.type", "placement_test")
        .in("quizzes.course_id", ids).order("id").range(start, start + size - 1);
      if (error) throw new Error("Nilai kuis belum dapat dimuat.");
      attempts.push(...data);
      if (data.length < size) return attempts;
    }
  }

  const [profile, attempts, saved, mastered] = await Promise.all([
    client.from("profiles").select("full_name,xp_total").eq("id", user.id).single(),
    readAttempts(),
    client.from("user_vocabulary_progress").select("vocabulary_id", { count: "exact", head: true })
      .eq("user_id", user.id),
    client.from("user_vocabulary_progress").select("vocabulary_id", { count: "exact", head: true })
      .eq("user_id", user.id).eq("status", "mastered"),
  ]);
  if (profile.error || saved.count === null || mastered.count === null) {
    throw new Error("Ringkasan belum dapat dimuat.");
  }
  return { level, summary: certificateSummary({
    name: profile.data.full_name, level: levelLabel(code), completedAt: completed[0].completed_at,
    lessons: level.completed, ...quizStats(attempts), saved: saved.count, mastered: mastered.count,
    xp: profile.data.xp_total,
  }) };
}
