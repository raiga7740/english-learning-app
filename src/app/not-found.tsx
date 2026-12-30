import { ButtonLink } from "@/components/ui/ButtonLink";

export default function NotFound() {
  return (
    <main className="auth">
      <h1>Halaman tidak ditemukan</h1>
      <p>Halaman ini tidak tersedia. Pilih materi lain di katalog kursus.</p>
      <ButtonLink href="/courses">Lihat kursus</ButtonLink>
    </main>
  );
}
