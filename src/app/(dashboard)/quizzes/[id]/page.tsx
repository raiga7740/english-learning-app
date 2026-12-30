import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/supabase/server";
import { playerItems, validId, type QuizReview } from "@/lib/quiz";
import { StudyHeader } from "@/components/features/StudyHeader";
import { QuizPlayer } from "@/components/features/QuizPlayer";
import { Icon } from "@/components/ui/Icon";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ attempt?: string }>;
};

export const metadata = { title: "Kuis" };

export default async function QuizPage({ params, searchParams }: Props) {
  const { client, user } = await requireUser();
  const { id } = await params;
  const { attempt } = await searchParams;
  if (!validId(id) || (attempt !== undefined && !validId(attempt))) notFound();

  const { data: quiz, error } = await client.from("quizzes")
    .select("title,description,passing_score,xp_reward,course_id")
    .eq("id", id).eq("is_published", true).maybeSingle();
  if (error) throw new Error("Kuis tidak dapat dimuat.");
  if (!quiz) notFound();
  const course = quiz.course_id && (await client.from("courses")
    .select("slug").eq("id", quiz.course_id).maybeSingle()).data;
  const back = course ? `/courses/${course.slug}` : "/courses";
  const header = (
    <>
      <Link href={back} className="text-link back-link"><Icon name="previous" /> {course ? "Kembali ke silabus" : "Katalog kursus"}</Link>
      <div className="page-heading reader-heading"><h1>{quiz.title}</h1></div>
    </>
  );

  if (attempt) {
    const { data: result, error } = await client.from("quiz_attempts")
      .select("total_correct,total_questions,score_percent,is_passed,duration_seconds,review")
      .eq("id", attempt).eq("quiz_id", id).eq("user_id", user.id)
      .not("submitted_at", "is", null).maybeSingle();
    if (error) throw new Error("Hasil kuis tidak dapat dimuat.");
    if (!result?.review) notFound();
    const review: QuizReview = result.review;
    return (
      <>
        <StudyHeader signedIn section="courses" />
        <main id="konten" tabIndex={-1} className="study reader quiz tabular-nums">
          {header}
          <section className={`quiz-score ${result.is_passed ? "is-pass" : "is-fail"}`}>
            <span className={`stat-chip ${result.is_passed ? "chip-success" : "chip-streak"}`} style={{ marginBottom: ".75rem" }}>
              <Icon name={result.is_passed ? "check" : "refresh"} />
              {result.is_passed ? "Lulus kuis" : "Belum lulus"}
            </span>
            <h2>Skor {result.score_percent.toLocaleString("id-ID")}%</h2>
            <p>{result.total_correct} dari {result.total_questions} jawaban benar (batas lulus {review.threshold}%)</p>
            <p>Waktu {result.duration_seconds} detik · +{review.xp} XP diperoleh</p>
          </section>
          <h2>Pembahasan</h2>
          <ol className="quiz-review-list">
            {review.items.map((item, i) => (
              <li key={item.question_id} className={`quiz-review ${item.correct ? "is-right" : "is-wrong"}`}>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className={`stat-chip ${item.correct ? "chip-success" : "chip-danger"}`}>
                    <Icon name={item.correct ? "check" : "close"} />
                    {item.correct ? "Benar" : "Salah"}
                  </span>
                  <span className="text-sm font-bold text-muted">Soal {i + 1}</span>
                </div>
                <h3>{item.prompt}</h3>
                <p><strong>Jawabanmu:</strong> {item.selected}</p>
                {!item.correct && <p><strong>Jawaban benar:</strong> {item.answer}</p>}
                <p className="text-sm">{item.explanation || "Pembahasan tambahan belum tersedia."}</p>
              </li>
            ))}
          </ol>
          <div className="quiz-actions">
            <Link href={back} className="button secondary">{course ? "Kembali ke silabus" : "Kursus"}</Link>
            <Link href={`/quizzes/${id}`} className="button primary"><Icon name="refresh" /> Ulangi kuis</Link>
          </div>
        </main>
      </>
    );
  }

  const [questions, history] = await Promise.all([
    client.rpc("quiz_items", { p_quiz_id: id }),
    client.from("quiz_attempts").select("id,score_percent,submitted_at,is_passed")
      .eq("quiz_id", id).eq("user_id", user.id).not("submitted_at", "is", null)
      .order("submitted_at", { ascending: false }).limit(5),
  ]);
  if (questions.error || history.error) throw new Error("Soal atau riwayat belum dapat dimuat.");
  const items = playerItems(questions.data);
  return (
    <>
      <StudyHeader signedIn section="courses" />
      <main id="konten" tabIndex={-1} className="study reader quiz tabular-nums">
        {header}
        <div className="quiz-panel">
          <p>{quiz.description}</p>
          <div className="quiz-meta">
            <span className="stat-chip chip-primary">{items.length} soal</span>
            <span className="stat-chip">Batas lulus {quiz.passing_score}%</span>
            <span className="stat-chip chip-streak"><Icon name="bolt" /> {quiz.xp_reward} XP saat pertama lulus</span>
          </div>
          <QuizPlayer key={id} quizId={id} items={items} />
        </div>
        <section className="mt-8">
          <h2 className="mb-3">Riwayat terbaru</h2>
          {!history.data.length && <p className="empty-state">Setelah kuis dikumpulkan, hasilnya akan muncul di sini.</p>}
          <div className="lesson-list">
            {history.data.map((row) => (
              <Link key={row.id} className="lesson-row" prefetch={false} href={`/quizzes/${id}?attempt=${row.id}`}>
                <span className={`lesson-index ${row.is_passed ? "is-done" : ""}`} aria-hidden="true">
                  <Icon name={row.is_passed ? "check" : "refresh"} />
                </span>
                <span className="lesson-description">
                  <strong>{row.score_percent}% — {row.is_passed ? "Lulus" : "Belum lulus"}</strong>
                  <small>
                    {new Date(row.submitted_at).toLocaleString("id-ID", {
                      timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short",
                    })} WIB
                  </small>
                </span>
                <Icon name="arrow" />
              </Link>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
