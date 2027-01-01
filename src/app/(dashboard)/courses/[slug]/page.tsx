import { levelLabel } from "@/lib/levels";
import Link from "next/link";
import { StudyHeader } from "@/components/features/StudyHeader";
import { Icon } from "@/components/ui/Icon";
import { getSyllabus } from "@/lib/courses";
import { requireUser } from "@/lib/supabase/server";

export const metadata = { title: "Silabus kursus" };

export default async function SyllabusPage({ params }: { params: Promise<{ slug: string }> }) {
  const { client } = await requireUser();
  const { slug } = await params;
  const { course, lessons } = await getSyllabus(client, slug);
  const quizzes = await client.from("quizzes").select("id,title,passing_score")
    .eq("course_id", course.id).eq("is_published", true).order("created_at");
  if (quizzes.error) throw new Error("Daftar kuis tidak dapat dimuat.");
  const done = lessons.filter((item) => item.completed).length;
  const current = lessons.findIndex(item => !item.completed);
  const percent = lessons.length ? Math.round(done / lessons.length * 10000) / 100 : 0;

  return (
    <>
      <StudyHeader signedIn section="courses" />
      <main id="konten" tabIndex={-1} className="study tabular-nums">
        <Link className="text-link back-link" href="/courses"><Icon name="previous" /> Katalog kursus</Link>
        <div className="page-heading">
          <h1>{course.title}</h1>
          <p>{levelLabel(course.level)} · {course.description}</p>
        </div>
        {!lessons.length ? <p>Materi kursus ini belum tersedia.</p> : (
          <>
            <section className="study-progress progress-panel">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2>{done === lessons.length ? "Kursus selesai!" : "Progres belajar"}</h2>
                <span className={`stat-chip ${done === lessons.length ? "chip-success" : "chip-primary"}`}>
                  {percent.toLocaleString("id-ID")}%
                </span>
              </div>
              <p>{done} dari {lessons.length} materi selesai</p>
              <progress
                className={done === lessons.length ? "is-complete" : undefined}
                aria-label="Progres kursus"
                value={done}
                max={lessons.length}
              />
            </section>
            <h2 className="mb-4">Peta belajar</h2>
            <ol className="lesson-list learning-path">
              {lessons.map((item, i) => (
                <li key={item.id} data-state={item.completed ? "done" : i === current ? "current" : "next"}>
                  <Link className="lesson-row" aria-current={i === current ? "step" : undefined} href={`/courses/${slug}/${item.slug}`}>
                    <span className={`lesson-index ${item.completed ? "is-done" : ""}`} aria-hidden="true">
                      {item.completed ? <Icon name="check" /> : i === current ? <Icon name="play" /> : i + 1}
                    </span>
                    <span className="lesson-description">
                      <strong>{item.title}</strong>
                      <small>
                        <b>{item.completed ? "Selesai" : i === current ? (done ? "Lanjutkan" : "Mulai di sini") : "Belum dimulai"}</b>
                        {" · "}<span className="whitespace-nowrap">{item.duration_minutes} menit</span>
                        {!item.completed && <span className="whitespace-nowrap"> · {item.xp_reward} XP</span>}
                      </small>
                    </span>
                    <Icon name="arrow" />
                  </Link>
                </li>
              ))}
            </ol>
          </>
        )}
        {quizzes.data.length > 0 && (
          <section className="course-quizzes">
            <h2>Kuis kursus</h2>
            {quizzes.data.map((quiz) => (
              <Link key={quiz.id} className="lesson-row" href={`/quizzes/${quiz.id}`}>
                <span className="lesson-index"><Icon name="checkBox" /></span>
                <span className="lesson-description">
                  <strong>{quiz.title}</strong>
                  <small>Batas lulus {quiz.passing_score}%</small>
                </span>
                <Icon name="arrow" />
              </Link>
            ))}
          </section>
        )}
      </main>
    </>
  );
}
