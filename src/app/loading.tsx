export default function Loading() {
  return (
    <main id="konten" tabIndex={-1} className="study" aria-busy="true" aria-label="Memuat halaman">
      <div className="skeleton h-10 w-56 mb-3" />
      <div className="skeleton h-5 w-80 max-w-full mb-6" />
      <div className="skeleton h-28 w-full mb-4" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        <div className="skeleton h-20 w-full" />
        <div className="skeleton h-20 w-full" />
        <div className="skeleton h-20 w-full" />
        <div className="skeleton h-20 w-full" />
      </div>
      <div className="skeleton h-40 w-full" />
    </main>
  );
}
