import { AuthForm } from "@/components/features/AuthForm";

export const metadata = { title: "Buat akun" };

export default function RegisterPage() {
  return (
    <>
      <h1>Buat akun belajar</h1>
      <AuthForm mode="register" />
    </>
  );
}
