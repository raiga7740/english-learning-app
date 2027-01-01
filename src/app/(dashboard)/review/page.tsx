import { notFound } from "next/navigation";
import { StudyHeader } from "@/components/features/StudyHeader";
import { QuizFeedback } from "@/components/features/QuizFeedback";
import { QuizPlayer } from "@/components/features/QuizPlayer";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Icon } from "@/components/ui/Icon";
import { englishChoices, reviewQueue } from "@/lib/practice";
import { playerItems, validId, type QuizReview } from "@/lib/quiz";
import { requireUser } from "@/lib/supabase/server";

export const metadata = { title: "Ulangi Kesalahan" };

async function SessionResult({ session }: { session: string }) {
  const { client, user } = await requireUser();
  if (!validId(session)) notFound();
  const { data, error } = await client.from("quiz_reviews").select("items,quiz_attempts!inner(quiz_id)")
    .eq("id", session).eq("user_id", user.id).maybeSingle();
  if (error) throw new Error("Pembahasan belum bisa dimuat.");
  if (!data) notFound();
  const items: QuizReview["items"] = data.items;
  const source = data.quiz_attempts as unknown as { quiz_id: string };
  return (
    <>
      <p role="status" className="font-bold">{items.filter(item => item.correct).length} dari {items.length} soal berhasil diperbaiki.</p>
      <div className="my-6"><QuizFeedback items={items} english={englishChoices(source.quiz_id)} /></div>
      <div className="start-links">
        <ButtonLink href="/review">Lihat sisa latihan</ButtonLink>
        <ButtonLink href="/dashboard" variant="secondary">Kembali ke dasbor</ButtonLink>
      </div>
    </>
  );
}

async function Queue() {
  const { client } = await requireUser();
  const { data, error } = await client.rpc("review_queue");
  if (error) throw new Error("Latihan belum bisa dimuat.");
  const { questions, wordIds } = reviewQueue(data);
  const source = questions[0];
  if (!source && !wordIds.size) return (
    <section className="progress-panel">
      <h2>Semua latihan sudah beres!</h2>
      <p>Belum ada soal atau kata yang perlu diulang. Yuk, lanjut ke materi berikutnya.</p>
      <div className="mt-4"><ButtonLink href="/dashboard">Lanjut belajar <Icon name="arrow" /></ButtonLink></div>
    </section>
  );
  const batch = questions.filter(q => q.attempt_id === source?.attempt_id).slice(0, 5);
  const quiz = source ? await client.rpc("quiz_items", { p_quiz_id: source.quiz_id }) : null;
  if (quiz?.error) throw new Error("Soal belum bisa dimuat.");
  const items = playerItems(quiz?.data ?? []).filter(item => batch.some(row => row.question_id === item.id));
  return (
    <>
      {source && (
        <section className="quiz-panel">
          <h2>{source.title}</h2>
          <p>{items.length} dari {questions.length} soal dalam sesi ini. Jawaban yang benar akan keluar dari daftar.</p>
          <QuizPlayer key={source.attempt_id} quizId={source.quiz_id} items={items} reviewAttempt={source.attempt_id} />
        </section>
      )}
      {wordIds.size > 0 && (
        <section className="practice">
          <div><h2>Latihan kosakata</h2><p>{wordIds.size} kata sulit atau siap diulang</p></div>
          <ButtonLink href="/vocabulary?ulang=1" variant={source ? "secondary" : "primary"}>
            <Icon name="cards" /> Latih kata
          </ButtonLink>
        </section>
      )}
    </>
  );
}

export default async function Review({ searchParams }: { searchParams: Promise<{ session?: string }> }) {
  const { session } = await searchParams;
  return (
    <>
      <StudyHeader signedIn section="dashboard" />
      <main className="study reader quiz tabular-nums" id="konten" tabIndex={-1}>
        <h1 className="mb-6">Ulangi Kesalahan</h1>
        {session !== undefined ? <SessionResult session={session} /> : <Queue />}
      </main>
    </>
  );
}
