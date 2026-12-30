import Link from "next/link";
import Markdown from "react-markdown";
import { createClient, requireUser } from "@/lib/supabase/server";
import { getLesson, getSyllabus, type LessonParams } from "@/lib/courses";
import { audioSource } from "@/lib/audio";
import { ButtonLink } from "@/components/ui/ButtonLink";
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
      <StudyHeader signedIn={signedIn} />
      <main className="study reader">
        <Link className="text-link" href={preview ? "/courses" : path}>
          {preview ? "Katalog kursus" : course.title}
        </Link>
        <h1>{lesson.title}</h1>
        <p>{preview && "Pratinjau gratis · "}{course.level} · {lesson.duration_minutes} menit</p>
        {lesson.content_md && <article className="reading"><Markdown skipHtml>{lesson.content_md}</Markdown></article>}
        {(audio || lesson.transcript) && (
          <section>
            <h2>Latihan menyimak</h2>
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
          <ul>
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
          <ButtonLink href={signedIn ? `${path}/${params.lessonSlug}` : "/register"}>
            {signedIn ? "Buka materi untuk menyimpan progres" : "Daftar untuk menyimpan progres"}
          </ButtonLink>
        ) : (
          <CompletionForm key={lesson.id} lessonId={lesson.id} slug={params.slug}
            completed={Boolean(completed)} activityId={crypto.randomUUID()} />
        )}
      </main>
    </>
  );
}
