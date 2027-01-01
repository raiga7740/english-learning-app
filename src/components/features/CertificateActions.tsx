"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";

export function CertificateActions({ text }: { text: string }) {
  const [result, setResult] = useState<"copied" | "manual" | null>(null);

  async function copy() {
    setResult(null);
    try {
      await navigator.clipboard.writeText(text);
      setResult("copied");
    } catch {
      setResult("manual");
    }
  }

  return (
    <div className="mt-5 text-center">
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" className="button primary" onClick={() => window.print()}>
          <Icon name="print" /> Cetak / Simpan PDF
        </button>
        <button type="button" className="button secondary" onClick={copy}>
          <Icon name="copy" /> Salin ringkasan
        </button>
      </div>
      <div role="status" className="mt-2 text-sm font-semibold">
        {result === "copied" && "Ringkasan berhasil disalin."}
        {result === "manual" && "Salin otomatis tidak tersedia. Pilih teks di bawah lalu salin secara manual."}
      </div>
      {result === "manual" && (
        <textarea aria-label="Teks ringkasan" className="mt-2 w-full rounded-xl border border-muted bg-surface p-3"
          rows={8} readOnly value={text} onFocus={event => event.currentTarget.select()} />
      )}
    </div>
  );
}
