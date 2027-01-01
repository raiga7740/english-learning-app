import { StudyHeader } from "@/components/features/StudyHeader";

export default function Loading() {
  return (
    <>
      <StudyHeader signedIn section="profile" />
      <main id="konten" tabIndex={-1} className="study reader">
        <p role="status">Memuat progres jenjang…</p>
        <div className="skeleton h-72 my-5" />
        <div className="skeleton h-12 w-52" />
      </main>
    </>
  );
}
