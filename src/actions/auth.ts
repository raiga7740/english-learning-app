"use server";

import { redirect } from "next/navigation";
import { afterAuthentication, createClient } from "@/lib/supabase/server";

export type AuthState = { error?: string; email?: string; name?: string };

export async function login(_previous: AuthState, form: FormData) {
  return authenticate("login", form);
}

export async function register(_previous: AuthState, form: FormData) {
  return authenticate("register", form);
}

async function authenticate(
  mode: "login" | "register",
  form: FormData,
): Promise<AuthState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const name = String(form.get("name") ?? "").trim();
  const invalid = (error: string) => ({ error, email, name });

  if (!/^\S+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254)
    return invalid("Masukkan alamat email yang valid.");
  if (!password) return invalid("Masukkan kata sandi.");
  if (mode === "register") {
    if (!name || name.length > 100) return invalid("Isi nama lengkap hingga 100 karakter.");
    if (password.length < 8) return invalid("Gunakan minimal 8 karakter untuk kata sandi.");
  }

  let destination = "/dashboard";
  try {
    const client = await createClient();
    const { auth } = client;
    const { data, error } = mode === "register"
      ? await auth.signUp({ email, password, options: { data: { full_name: name } } })
      : await auth.signInWithPassword({ email, password });

    if (error) {
      if (error.status === 429) return invalid("Terlalu banyak percobaan. Coba lagi nanti.");
      if (error.code === "email_not_confirmed") return invalid("Konfirmasi emailmu sebelum masuk.");
      if (error.code === "weak_password") return invalid("Gunakan kata sandi yang lebih kuat.");
      if (!error.status || error.status >= 500) return invalid("Layanan akun sedang bermasalah. Coba lagi nanti.");
      return invalid(mode === "login"
        ? "Email atau kata sandi salah. Periksa kembali keduanya."
        : "Pendaftaran gagal. Periksa datamu atau masuk jika sudah memiliki akun.");
    }
    destination = data.session ? await afterAuthentication(client, data.session.user.id) : "/login?notice=check";
  } catch {
    return invalid("Layanan akun belum dapat dihubungi. Coba lagi nanti.");
  }
  redirect(destination);
}

export async function logout() {
  const client = await createClient();
  const { error } = await client.auth.signOut({ scope: "local" });
  if (error) redirect("/dashboard?notice=logout");
  redirect("/login?notice=out");
}
