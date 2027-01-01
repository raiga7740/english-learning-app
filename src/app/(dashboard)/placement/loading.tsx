import { StudyHeader } from "@/components/features/StudyHeader";

export default function Loading() {
  return (
    <>
      <StudyHeader signedIn section="courses" />
      <main className="study reader" id="konten" tabIndex={-1}>
        <p role="status">Memuat tes penempatan…</p>
        <div className="skeleton mt-4 h-64" />
      </main>
    </>
  );
}
