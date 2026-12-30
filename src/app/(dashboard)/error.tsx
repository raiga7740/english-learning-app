"use client";

export default function StudyError({ reset }: { reset: () => void }) {
  return <main className="study">
    <h1>Data belajar belum dapat dimuat</h1>
    <p role="alert">Periksa koneksi internetmu dan coba lagi.</p>
    <button className="button primary" onClick={reset}>Coba lagi</button>
  </main>;
}
