import { AuthForm } from "@/components/features/AuthForm";

type Props = { searchParams: Promise<{ notice?: string }> };

export const metadata = { title: "Masuk" };

export default async function LoginPage({ searchParams }: Props) {
  const { notice } = await searchParams;
  return (
    <>
      <h1>Masuk untuk belajar</h1>
      {notice === "check" && <p role="status">Periksa kotak masuk dan folder spam untuk tautan konfirmasi. Jika sudah punya akun, silakan masuk.</p>}
      {notice === "expired" && <p role="alert">Tautan tidak berlaku. Gunakan email konfirmasi terbaru atau hubungi pengelola.</p>}
      {notice === "out" && <p role="status">Kamu sudah keluar.</p>}
      <AuthForm mode="login" />
    </>
  );
}
