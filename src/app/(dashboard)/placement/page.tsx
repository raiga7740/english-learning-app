import { levelLabel } from "@/lib/levels";
import { notFound } from "next/navigation";
import { StudyHeader } from "@/components/features/StudyHeader";
import { QuizPlayer } from "@/components/features/QuizPlayer";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Icon } from "@/components/ui/Icon";
import { placementId, recommendation } from "@/lib/practice";
import { playerItems, validId } from "@/lib/quiz";
import { requireUser } from "@/lib/supabase/server";

export const metadata = { title: "Tes penempatan" };

type Props = { searchParams: Promise<{ attempt?: string; ulang?: string }> };

export default async function Placement({ searchParams }: Props) {
  const { client, user } = await requireUser();
  const { attempt, ulang } = await searchParams;
  if (attempt !== undefined && !validId(attempt)) notFound();

  let query = client.from("quiz_attempts").select("score_percent,total_correct,total_questions,submitted_at,lesson:review->>placement_lesson,course:review->>placement_course")
    .eq("quiz_id", placementId).eq("user_id", user.id).not("submitted_at", "is", null)
    .order("submitted_at", { ascending: false }).order("id", { ascending: false }).limit(1);
  if (attempt) query = query.eq("id", attempt);
  const { data: result, error } = await query.maybeSingle();
  if (error) throw new Error("Hasil tes belum bisa dimuat.");
  if (attempt && !result) notFound();

  const showResult = result && ulang !== "1";
  // Attempts made before migration 008 stored only a first-conversations lesson.
  const advice = recommendation(result?.score_percent ?? 0, result?.course ?? (result?.lesson ? "first-conversations" : undefined));
  const course = `/courses/${advice.course}`;
  const lessons = showResult ? await client.from("lessons").select("slug,title,courses!inner(slug)")
    .eq("courses.slug", advice.course).eq("is_published", true).order("sort_order").order("slug") : null;
  const questions = !showResult ? await client.rpc("quiz_items", { p_quiz_id: placementId }) : null;
  if (lessons?.error || questions?.error) throw new Error("Tes penempatan belum bisa dimuat.");
  const items = playerItems(questions?.data ?? []);
  const start = lessons?.data?.[0];

  const target = lessons?.data?.find(lesson => lesson.slug === result?.lesson)
    ?? lessons?.data?.[advice.index] ?? start;

  return (
    <>
      <StudyHeader signedIn section="courses" />
      <main className="study reader quiz tabular-nums" id="konten" tabIndex={-1}>
        <div className="page-heading">
          <h1>Tes penempatan</h1>
          {showResult ? (
            <p>Hasil {new Date(result.submitted_at).toLocaleString("id-ID", {
              dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta",
            })} WIB</p>
          ) : <p>Jawab {items.length} soal dasar untuk memilih titik awal di A1 atau A2. Kamu bebas memilih setelah tes.</p>}
        </div>
        {showResult ? (
          <section className="progress-panel">
            <h2>{levelLabel(advice.level)}</h2>
            <p role="status"><strong className="text-primary text-xl">{result.score_percent.toLocaleString("id-ID")}%</strong>
              {" · "}{result.total_correct} dari {result.total_questions} jawaban benar</p>
            <p>{target ? advice.reason : "Pilih kursus yang tersedia di katalog."}</p>
            {target && <h3 className="mt-5">Materi yang disarankan</h3>}
            <div className="start-links mt-3">
              <ButtonLink href={target ? `${course}/${target.slug}` : "/courses"}>
                {target?.title ?? "Lihat kursus"} <Icon name="arrow" />
              </ButtonLink>
              {advice.course === "past-experiences" && (
                <ButtonLink variant="secondary" href="/courses?level=A1">Ulangi dasar A1</ButtonLink>
              )}
              {start && start !== target && (
                <ButtonLink variant="secondary" href={`${course}/${start.slug}`}>Mulai dari awal</ButtonLink>
              )}
              <ButtonLink variant="secondary" href="/placement?ulang=1">Ulangi tes</ButtonLink>
            </div>
          </section>
        ) : (
          <section className="quiz-panel">
            <h2>Percakapan sehari-hari</h2>
            <p>Mulai dari sapaan, angka, dan perkenalan hingga rencana dan pengalaman masa lalu. Pilih satu jawaban untuk setiap soal.</p>
            <QuizPlayer quizId={placementId} items={items} />
          </section>
        )}
      </main>
    </>
  );
}
