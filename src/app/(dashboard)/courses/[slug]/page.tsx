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
  const percent = lessons.length ? Math.round(done / lessons.length * 10000) / 100 : 0;

  return (
    <>
      <StudyHeader signedIn />
      <main className="study">
        <Link className="text-link" href="/courses">Katalog kursus</Link>
        <h1>{course.title}</h1>
        <p>Tingkat {course.level} · {course.description}</p>
        {!lessons.length ? <p>Materi kursus ini belum tersedia.</p> : (
          <>
            <section className="study-progress">
              <h2>{done === lessons.length ? "Kursus selesai!" : "Progres belajar"}</h2>
              <p>{done} dari {lessons.length} materi selesai · {percent.toLocaleString("id-ID")}%</p>
              <progress aria-label="Progres kursus" value={done} max={lessons.length} />
            </section>
            <ol>
              {lessons.map((item, i) => (
                <li key={item.id}>
                  <Link className="lesson-row" href={`/courses/${slug}/${item.slug}`}>
                    <span>{item.completed ? <Icon name="check" /> : i + 1}</span>
                    <div>
                      <h2>{item.title}</h2>
                      <p>{item.duration_minutes} menit · {item.completed ? "Selesai" : `${item.xp_reward} XP`}</p>
                    </div>
                    <Icon name="next" />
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
                <Icon name="check" />
                <div>
                  <h3>{quiz.title}</h3>
                  <p>Buka kuis · Batas lulus {quiz.passing_score}%</p>
                </div>
                <Icon name="next" />
              </Link>
            ))}
          </section>
        )}
      </main>
    </>
  );
}
