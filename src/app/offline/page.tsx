import Link from "next/link";
import { StudyHeader } from "@/components/features/StudyHeader";
import { Icon } from "@/components/ui/Icon";
import { RetryButton } from "./RetryButton";

export const metadata = { title: "Koneksi terputus", robots: { index: false } };

export default function OfflinePage() {
  return (
    <>
      <StudyHeader accountPage />
      <main id="konten" tabIndex={-1} className="study offline-page">
        <h1>Koneksi terputus</h1>
        <p>Progres yang sudah tersimpan tetap aman di akunmu. Periksa koneksi internet, lalu coba lagi.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <RetryButton />
          <Link className="button secondary" prefetch={false} href="/">
            <Icon name="previous" /> Ke beranda
          </Link>
        </div>
      </main>
    </>
  );
}
