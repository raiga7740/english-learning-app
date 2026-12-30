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
        <main id="konten" tabIndex={-1} className="study reader quiz">
          {header}
          <section className="quiz-score">
            <h2>{result.is_passed ? "Lulus" : "Belum lulus"} · {result.score_percent.toLocaleString("id-ID")}%</h2>
            <p>{result.total_correct} dari {result.total_questions} benar · Batas lulus {review.threshold}%</p>
            <p>{result.duration_seconds} detik · {review.xp} XP diperoleh</p>
          </section>
          <h2>Pembahasan</h2>
          <ol>
            {review.items.map((item, i) => (
              <li key={item.question_id} className="quiz-review">
                <h3>{i + 1}. {item.prompt}</h3>
                <p className={item.correct ? "right" : "wrong"}>
                  {item.correct ? "Benar" : "Salah"} · Jawabanmu: {item.selected}
                </p>
                {!item.correct && <p>Jawaban benar: <strong>{item.answer}</strong></p>}
                <p>{item.explanation || "Pembahasan tambahan belum tersedia."}</p>
              </li>
            ))}
          </ol>
          <div className="quiz-actions">
            <Link href={back} className="button secondary">{course ? "Silabus" : "Kursus"}</Link>
            <Link href={`/quizzes/${id}`} className="button primary">Ulangi kuis</Link>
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
      <main id="konten" tabIndex={-1} className="study reader quiz">
        {header}
        <div className="quiz-panel">
          <p>{quiz.description}</p>
          <p className="quiz-meta">{items.length} soal · Batas lulus {quiz.passing_score}% · {quiz.xp_reward} XP saat pertama lulus</p>
          <QuizPlayer key={id} quizId={id} items={items} />
        </div>
        <section>
          <h2>Riwayat terbaru</h2>
          {!history.data.length && <p>Setelah kuis dikumpulkan, hasilnya akan muncul di sini.</p>}
          {history.data.map((row) => (
            <Link key={row.id} className="text-link" prefetch={false} href={`/quizzes/${id}?attempt=${row.id}`}>
              {new Date(row.submitted_at).toLocaleString("id-ID", {
                timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short",
              })} WIB · {row.score_percent}% · {row.is_passed ? "Lulus" : "Belum lulus"}
            </Link>
          ))}
        </section>
      </main>
    </>
  );
}
