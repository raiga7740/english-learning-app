"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, register, type AuthState } from "@/actions/auth";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const registering = mode === "register";
  // Keep the action reference stable when React resumes a native form submission.
  const action = registering ? register : login;
  const [state, submit, pending] = useActionState<AuthState, FormData>(action, {});
  return (
    <>
      <form action={submit} className="account-form" aria-busy={pending}>
        {registering && (
          <label>Nama lengkap
            <input name="name" required maxLength={100} autoComplete="name" defaultValue={state.name} />
          </label>
        )}
        <label>Alamat email
          <input name="email" type="email" required maxLength={254} autoComplete="email" defaultValue={state.email} />
        </label>
        <label>Kata sandi
          <input name="password" type="password" required minLength={registering ? 8 : undefined}
            autoComplete={registering ? "new-password" : "current-password"} />
          {registering && <small>Gunakan minimal 8 karakter.</small>}
        </label>
        {state.error && <p role="alert">{state.error}</p>}
        <button type="submit" className="button primary" disabled={pending}>
          {pending ? "Mohon tunggu…" : registering ? "Buat akun" : "Masuk"}
        </button>
      </form>
      <p>
        {registering ? "Sudah punya akun? " : "Belum punya akun? "}
        <Link className="text-link min-w-11" href={registering ? "/login" : "/register"}>{registering ? "Masuk" : "Daftar"}</Link>
      </p>
    </>
  );
}
