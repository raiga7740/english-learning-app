import Link from "next/link";
import Markdown from "react-markdown";
import { createClient, requireUser } from "@/lib/supabase/server";
import { getLesson, getSyllabus, type LessonParams } from "@/lib/courses";
import { audioSource } from "@/lib/audio";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Icon } from "@/components/ui/Icon";
import { AudioBar } from "./AudioBar";
import { CompletionForm } from "./CompletionForm";
import { StudyHeader } from "./StudyHeader";

export async function LessonReader({ params, preview }: { params: LessonParams; preview: boolean }) {
  const client = preview ? await createClient() : (await requireUser()).client;
  const { lesson, course, words } = await getLesson(client, params, preview);
  const signedIn = !preview || Boolean((await client.auth.getClaims()).data?.claims.sub);
  const path = `/courses/${params.slug}`;
  const audio = audioSource(lesson.media_url);
  const syllabus = preview ? null : await getSyllabus(client, params.slug);
  const completed = syllabus?.lessons.some((item) => item.id === lesson.id && item.completed);
  return (
    <>
      <StudyHeader signedIn={signedIn} section="courses" />
      <main className="study reader" id="konten" tabIndex={-1}>
        <Link className="text-link back-link" href={preview ? "/courses" : path}>
          <Icon name="previous" />
          {preview ? "Katalog kursus" : course.title}
        </Link>
        <div className="page-heading reader-heading">
          <h1>{lesson.title}</h1>
          <div className="lesson-meta">
            {preview && <span className="stat-chip chip-success">Pratinjau gratis</span>}
            <span className="stat-chip chip-primary"><Icon name="level" /> {course.level === "A1" ? "Pemula (A1)" : course.level}</span>
            <span className="stat-chip"><Icon name="clock" /> {lesson.duration_minutes} menit</span>
          </div>
        </div>
        {lesson.content_md && <article className="reading"><Markdown skipHtml>{lesson.content_md}</Markdown></article>}
        {(audio || lesson.transcript) && (
          <section className="listening-panel">
            <h2>{audio ? "Latihan menyimak" : "Contoh percakapan"}</h2>
            {audio && <AudioBar key={audio} src={audio} label={`Dengarkan ${lesson.title}`} />}
            {lesson.transcript && (
              <details open={!audio}>
                <summary>Transkrip</summary>
                <p lang="en">{lesson.transcript}</p>
              </details>
            )}
          </section>
        )}
        {!lesson.content_md && !audio && !lesson.transcript && <p>Isi materi belum tersedia.</p>}
        <section>
          <h2>Kosakata</h2>
          {!words.length && <p>Belum ada kosakata untuk materi ini.</p>}
          <ul className="word-list">
            {words.map((word) => {
              const src = audioSource(word.audio_url);
              return (
                <li className="word" key={word.id}>
                  <h3 lang="en">{word.word} <span>{word.phonetic}</span></h3>
                  <strong>{word.meaning_id}</strong>
                  {word.example_en && <p lang="en">{word.example_en}</p>}
                  {word.example_id && <p>{word.example_id}</p>}
                  {src && <AudioBar key={src} src={src} label={`Dengarkan kata ${word.word}`} />}
                </li>
              );
            })}
          </ul>
        </section>
        {preview ? (
          <section className="practice reader-next">
            <div>
              <h2>Simpan progres belajarmu</h2>
              <p>{signedIn ? "Buka versi kursus untuk mencatat penyelesaian materi." : "Buat akun untuk menandai materi selesai dan melanjutkan kursus."}</p>
            </div>
            <ButtonLink href={signedIn ? `${path}/${params.lessonSlug}` : "/register"}>
              {signedIn ? "Buka materi" : "Buat akun"} <Icon name="arrow" />
            </ButtonLink>
          </section>
        ) : (
          <CompletionForm key={lesson.id} lessonId={lesson.id} slug={params.slug}
            completed={Boolean(completed)} activityId={crypto.randomUUID()} />
        )}
      </main>
    </>
  );
}
