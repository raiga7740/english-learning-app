import "server-only";
import { notFound } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";

export type LessonParams = { slug: string; lessonSlug: string };

export async function getSyllabus(client: SupabaseClient, slug: string) {
  const { data: course, error } = await client.from("courses")
    .select("id,slug,title,description,level")
    .eq("slug", slug).eq("is_published", true).maybeSingle();
  if (error) throw new Error("Kursus tidak dapat dimuat.");
  if (!course) notFound();

  const result = await client.from("lessons")
    .select("id,slug,title,duration_minutes,xp_reward,lesson_progress(status)")
    .eq("course_id", course.id).eq("is_published", true)
    .order("sort_order").order("slug");
  if (result.error) throw new Error("Silabus tidak dapat dimuat.");
  const lessons = result.data.map(({ lesson_progress, ...row }) => ({
    ...row,
    completed: lesson_progress.some((entry) => entry.status === "completed"),
  }));
  return { course, lessons };
}

export async function getLesson(client: SupabaseClient, { slug, lessonSlug }: LessonParams, preview: boolean) {
  let query = client.from("lessons")
    .select("id,title,content_md,type,media_url,transcript,duration_minutes,courses!inner(title,level)")
    .eq("courses.slug", slug).eq("courses.is_published", true)
    .eq("slug", lessonSlug).eq("is_published", true);
  if (preview) query = query.eq("is_free_preview", true);
  const { data, error } = await query.maybeSingle();
  if (error) throw new Error("Materi tidak dapat dimuat.");
  if (!data) notFound();

  const words = await client.from("vocabularies")
    .select("id,word,phonetic,meaning_id,example_en,example_id,audio_url,lesson_vocabularies!inner(lesson_id)")
    .eq("lesson_vocabularies.lesson_id", data.id).order("word");
  if (words.error) throw new Error("Kosakata tidak dapat dimuat.");
  // Untyped Supabase clients infer all embeds as arrays, including this many-to-one.
  const course = data.courses as unknown as { title: string; level: string };
  return { lesson: data, course, words: words.data };
}
