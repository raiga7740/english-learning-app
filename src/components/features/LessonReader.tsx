import { levelLabel } from "@/lib/levels";
import Link from "next/link";
import type { Root, ElementContent } from "hast";
import { lessonMatcher } from "@/lib/lesson-words";
import { LessonVocabulary } from "./LessonVocabulary";
import Markdown from "react-markdown";
import { createClient, requireUser } from "@/lib/supabase/server";
import { getLesson, getSyllabus, type LessonParams } from "@/lib/courses";
import { audioSource } from "@/lib/audio";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Icon } from "@/components/ui/Icon";
import { AudioBar } from "./AudioBar";
import { CompletionForm } from "./CompletionForm";
import { ShadowingPractice } from "./ShadowingPractice";
import { StudyHeader } from "./StudyHeader";

export async function LessonReader({ params, preview }: { params: LessonParams; preview: boolean }) {
  const client = preview ? await createClient() : (await requireUser()).client;
  const { lesson, course, words } = await getLesson(client, params, preview);
  const signedIn = !preview || Boolean((await client.auth.getClaims()).data?.claims.sub);
  const match = lessonMatcher(words);
  const progress = signedIn && words.length ? await client.from("user_vocabulary_progress")
    .select("vocabulary_id").in("vocabulary_id", words.map(word => word.id)) : null;
  if (progress?.error) throw new Error("Status latihan tidak dapat dimuat.");
  const savedIds = signedIn ? progress?.data.map(row => row.vocabulary_id) ?? [] : null;

  function textWithWords(text: string) {
    return match(text).map(({ id, text }, index) => id ? (
      <button key={index} type="button" className="lesson-word" lang="en"
        aria-haspopup="dialog" data-word-id={id}>{text}</button>
    ) : text);
  }

  // Transform only parsed text nodes. Never put buttons inside links or code.
  function markWords() {
    function visit(node: ElementContent): ElementContent[] {
      if (node.type === "text") {
        return match(node.value).map(({ id, text }) => id ? {
          type: "element", tagName: "button",
          properties: { type: "button", className: ["lesson-word"], lang: "en",
            ariaHasPopup: "dialog", dataWordId: id },
          children: [{ type: "text", value: text }],
        } : { type: "text", value: text });
      }
      if (node.type === "element" && !["a", "code", "pre"].includes(node.tagName)) {
        node.children = node.children.flatMap(visit);
      }
      return [node];
    }
    return (tree: Root) => {
      for (const node of tree.children) if (node.type === "element") visit(node);
    };
  }

  const path = `/courses/${params.slug}`;
  const audio = audioSource(lesson.media_url);
  // For text dialogues, introduce the scene before the conversation and
  // leave the grammar and speaking task together immediately after it.
  const blocks = lesson.content_md?.split("\n\n") ?? [];
  const intro = !audio && lesson.transcript && blocks.length > 1 ? blocks.shift() : null;
  const reading = blocks.join("\n\n");
  const examples = words.filter(word => word.example_en?.trim())
    .map(word => ({ en: word.example_en, id: word.example_id }));
  const syllabus = preview ? null : await getSyllabus(client, params.slug);
  const completed = syllabus?.lessons.some((item) => item.id === lesson.id && item.completed);
  return (
    <>
      <StudyHeader signedIn={signedIn} section="courses" />
      <LessonVocabulary key={lesson.id} words={words} savedIds={savedIds}>
        <Link className="text-link back-link" href={preview ? "/courses" : path}>
          <Icon name="previous" />
          {preview ? "Katalog kursus" : course.title}
        </Link>
        <div className="page-heading reader-heading">
          <h1>{lesson.title}</h1>
          <div className="lesson-meta">
            {preview && <span className="stat-chip chip-success">Pratinjau gratis</span>}
            <span className="stat-chip chip-primary"><Icon name="level" /> {levelLabel(course.level)}</span>
            <span className="stat-chip"><Icon name="clock" /> {lesson.duration_minutes} menit</span>
          </div>
        </div>
        {intro && <div className="reading"><Markdown skipHtml rehypePlugins={[markWords]}>{intro}</Markdown></div>}
        {!intro && reading && <article className="reading"><Markdown skipHtml rehypePlugins={[markWords]}>{reading}</Markdown></article>}
        {(audio || lesson.transcript) && (
          <section className="listening-panel">
            <h2>{audio ? "Latihan menyimak" : "Contoh percakapan"}</h2>
            {audio && <AudioBar key={audio} src={audio} label={`Dengarkan ${lesson.title}`} />}
            {intro ? (
              <div lang="en" className="mt-3 grid gap-1">
                {lesson.transcript.split("\n").map((line: string, i: number) => <p key={i}>{textWithWords(line)}</p>)}
              </div>
            ) : lesson.transcript && (
              <details open={!audio}>
                <summary>Transkrip</summary>
                <p lang="en">{textWithWords(lesson.transcript)}</p>
              </details>
            )}
          </section>
        )}
        {intro && (
          <article className="reading">
            <Markdown skipHtml rehypePlugins={[markWords]} components={{ em: ({ children }) => <em lang="en">{children}</em> }}>
              {reading}
            </Markdown>
          </article>
        )}
        {examples.length > 0 && <ShadowingPractice key={`practice-${lesson.id}`} examples={examples} />}
        {!lesson.content_md && !audio && !lesson.transcript && <p>Isi materi belum tersedia.</p>}
        <section>
          <h2>Kosakata</h2>
          {!words.length && <p>Belum ada kosakata untuk materi ini.</p>}
          <ul className="word-list">
            {words.map((word) => {
              const src = audioSource(word.audio_url);
              return (
                <li className="word" key={word.id}>
                  <h3 lang="en"><button type="button" className="lesson-word"
                    aria-haspopup="dialog" data-word-id={word.id}>{word.word}</button> <span>{word.phonetic}</span></h3>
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
      </LessonVocabulary>
    </>
  );
}
