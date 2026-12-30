"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="konten" tabIndex={-1} className="auth">
      <h1>Halaman belum dapat dimuat</h1>
      <p role="alert">Periksa koneksi internetmu, lalu coba lagi.</p>
      <button type="button" className="button primary" onClick={reset}>Coba lagi</button>
    </main>
  );
}
