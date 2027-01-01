import { StudyHeader } from "@/components/features/StudyHeader";

export default function Loading() {
  return (
    <>
      <StudyHeader signedIn section="dashboard" />
      <main className="study reader" id="konten" tabIndex={-1}>
        <p role="status">Memuat latihan…</p>
        <div className="skeleton mt-4 h-64" />
      </main>
    </>
  );
}
