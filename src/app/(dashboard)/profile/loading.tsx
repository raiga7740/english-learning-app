import { StudyHeader } from "@/components/features/StudyHeader";

export default function Loading() {
  return (
    <>
      <StudyHeader signedIn section="profile" />
      <main id="konten" tabIndex={-1} className="study">
        <p role="status">Memuat profil belajar…</p>
        <div className="skeleton h-28 my-5" />
        <div className="skeleton h-80" />
      </main>
    </>
  );
}
