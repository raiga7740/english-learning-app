"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/supabase/server";
import { getSyllabus } from "@/lib/courses";

export async function completeLesson(
  slug: string,
  lessonId: string,
  activityId: string,
  _previous: string,
  form: FormData,
): Promise<string> {
  const { client } = await requireUser();
  const seconds = Number(form.get("duration"));
  if (!form.has("duration") || !Number.isInteger(seconds) || seconds < 0 || seconds > 86400)
    return "Durasi tidak valid. Muat ulang halaman dan coba lagi.";

  const { lessons } = await getSyllabus(client, slug);
  const index = lessons.findIndex((item) => item.id === lessonId);
  if (index < 0) return "Materi sudah tidak tersedia.";
  const { error } = await client.rpc("complete_lesson", {
    p_lesson_id: lessonId,
    p_duration_seconds: seconds,
    p_activity_id: activityId,
  });
  if (error) return "Progres belum tersimpan. Coba lagi.";

  const coursePath = `/courses/${slug}`;
  revalidatePath(coursePath, "layout");
  revalidatePath("/dashboard");
  revalidatePath("/profile");
  const next = lessons.slice(index + 1).find((item) => !item.completed);
  redirect(next ? `${coursePath}/${next.slug}` : coursePath);
}
