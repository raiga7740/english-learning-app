"use client";

export default function StudyError({ reset }: { reset: () => void }) {
  return <main id="konten" tabIndex={-1} className="study study-state">
    <h1>Data belajar belum dapat dimuat</h1>
    <p role="alert">Periksa koneksi internetmu dan coba lagi.</p>
    <button className="button primary" onClick={reset}>Coba lagi</button>
  </main>;
}
