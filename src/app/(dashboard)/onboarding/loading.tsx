import { StudyHeader } from "@/components/features/StudyHeader";

export default function Loading() {
  return (
    <>
      <StudyHeader accountPage />
      <main id="konten" tabIndex={-1} className="study onboarding" aria-busy="true" aria-label="Memuat pilihan belajar">
        <div className="skeleton h-4 mb-6" />
        <div className="skeleton h-10 w-4/5 mb-5" />
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4].map(key => <div className="skeleton h-20" key={key} />)}
        </div>
        <div className="skeleton h-12 mt-6" />
      </main>
    </>
  );
}
