"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/server";
import { validId } from "@/lib/quiz";
import { parseDisplayName } from "@/lib/profile";
import { parseGoal, validReview } from "@/lib/vocabulary";

export async function saveWord(id: string) {
  const { client } = await requireUser();
  const unavailable = "Kata tidak tersedia. Muat ulang materi.";
  if (!validId(id)) return { error: unavailable };
  // The RPC checks both lesson and course publication in the insert transaction.
  const { error } = await client.rpc("save_vocabulary", { p_word: id });
  if (error) return { error: error.code === "42501" ? unavailable : "Kata belum tersimpan. Coba lagi." };
  revalidatePath("/vocabulary");
  revalidatePath("/dashboard");
  return { error: null };
}

export async function reviewWord(id: string, revision: number, quality: number, seconds: number) {
  const { client } = await requireUser();
  if (!validId(id) || !validReview(revision, quality, seconds)) {
    return { error: "Penilaian tidak valid. Muat ulang daftar kata." };
  }
  const { data, error } = await client.rpc("review_vocabulary", {
    p_word: id, p_revision: revision, p_quality: quality, p_duration_seconds: seconds,
  });
  if (error?.code === "P0001" || error?.code === "42501") {
    return { error: "Kartu sudah dinilai atau tidak tersedia. Muat ulang daftar kata." };
  }
  if (error || typeof data !== "number") return { error: "Penilaian belum terkonfirmasi. Coba lagi." };
  revalidatePath("/dashboard");
  revalidatePath("/profile");
  revalidatePath("/vocabulary");
  revalidatePath("/review");
  return { xp: data };
}

export async function saveGoal(_previous: string, form: FormData) {
  const { client, user } = await requireUser();
  const goal = parseGoal(form.get("minutes"));
  if (!goal) return "Masukkan bilangan bulat dari 1 sampai 1.440 menit.";
  const { error } = await client.from("profiles").update({ daily_goal_minutes: goal })
    .eq("id", user.id).select("daily_goal_minutes").single();
  if (error) return "Target belum tersimpan. Coba lagi.";
  revalidatePath("/dashboard");
  revalidatePath("/profile");
  return "Target harian tersimpan.";
}

export async function saveProfile(_previous: string, form: FormData) {
  const { client, user } = await requireUser();
  const name = parseDisplayName(form.get("name"));
  const goal = parseGoal(form.get("minutes"));
  if (!name) return "Isi nama dengan huruf atau angka, maksimal 100 karakter.";
  if (!goal) return "Masukkan bilangan bulat dari 1 sampai 1.440 menit.";

  const { error } = await client.from("profiles")
    .update({ full_name: name, daily_goal_minutes: goal })
    .eq("id", user.id).select("id").single();
  if (error) return "Perubahan belum tersimpan. Coba lagi.";
  revalidatePath("/dashboard");
  revalidatePath("/profile");
  return "Profil tersimpan.";
}
