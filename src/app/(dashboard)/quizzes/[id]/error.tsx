"use client";

export default function QuizError({ reset }: { reset: () => void }) {
  return (
    <main className="study quiz">
      <h1>Kuis belum dapat dimuat</h1>
      <p role="alert">Periksa koneksi internetmu dan coba lagi.</p>
      <button className="button primary" onClick={reset}>Coba lagi</button>
    </main>
  );
}
