"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";

const items = [
  {
    prompt: "Kamu baru pertama kali berkenalan dengan teman baru. Apa yang paling pas diucapkan?",
    options: [
      { key: "A", text: "Nice to meet you!", lang: "en" },
      { key: "B", text: "See you yesterday!", lang: "en" },
      { key: "C", text: "Good night, thank you!", lang: "en" },
    ],
    answer: "A",
    explanation: "\"Nice to meet you!\" dipakai saat baru berkenalan dengan seseorang.",
  },
  {
    prompt: "Saat ingin berpamitan dengan teman sekelas di sore hari, kamu bisa bilang…",
    options: [
      { key: "A", text: "What is your name?", lang: "en" },
      { key: "B", text: "See you tomorrow!", lang: "en" },
      { key: "C", text: "I am from Bandung.", lang: "en" },
    ],
    answer: "B",
    explanation: "\"See you tomorrow!\" artinya sampai jumpa besok — santai dan natural.",
  },
];

export function MiniPractice() {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const current = items[step];
  const isCorrect = picked === current.answer;

  function choose(key: string) {
    if (picked) return;
    setPicked(key);
    if (key === current.answer) setScore((value) => value + 1);
  }

  function next() {
    if (step + 1 < items.length) {
      setStep(step + 1);
      setPicked(null);
    } else {
      setDone(true);
    }
  }

  function reset() {
    setStep(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  }

  return (
    <section className="shell mini-practice" id="latihan-cepat" aria-labelledby="mini-practice-title">
      <div className="mini-practice-box">
        <div>
          <h2 id="mini-practice-title">Coba 1 menit sekarang</h2>
          <p className="intro" style={{ marginBlock: ".75rem 1rem" }}>
            Pilih jawaban yang paling natural. Kamu langsung mendapat penjelasan tanpa perlu membuat akun.
          </p>
          <div className="hero-pills" style={{ marginTop: 0 }}>
            <span className="stat-chip chip-primary"><Icon name="bolt" /> Latihan interaktif</span>
            <span className="stat-chip chip-success">Skor {score} dari {items.length}</span>
          </div>
        </div>

        <div>
          {done ? (
            <div className="progress-panel" style={{ textAlign: "center" }}>
              <span className="stat-chip chip-success" style={{ marginBottom: ".75rem" }}>
                <Icon name="check" /> Selesai!
              </span>
              <h3>Skor kamu {score} dari {items.length}</h3>
              <p>Siap lanjut ke materi percakapan pertama?</p>
              <div className="start-links" style={{ justifyContent: "center", marginTop: "1rem" }}>
                <button type="button" className="button secondary" onClick={reset}>
                  <Icon name="refresh" /> Coba lagi
                </button>
              </div>
            </div>
          ) : (
            <div>
              <p style={{ fontWeight: 800, color: "var(--color-ink)", lineHeight: 1.45 }}>
                {current.prompt}
              </p>
              <div className="mini-quiz-options" role="group" aria-label="Pilihan jawaban">
                {current.options.map((opt) => {
                  const state = !picked
                    ? undefined
                    : opt.key === current.answer
                      ? "correct"
                      : opt.key === picked
                        ? "wrong"
                        : undefined;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      className="mini-option"
                      data-state={state}
                      disabled={Boolean(picked)}
                      onClick={() => choose(opt.key)}
                    >
                      <span className="option-key" aria-hidden="true">{opt.key}</span>
                      <span lang={opt.lang}>{opt.text}</span>
                    </button>
                  );
                })}
              </div>
              {picked && (
                <div className={`mini-feedback ${isCorrect ? "is-right" : "is-wrong"}`} role="status" aria-live="polite">
                  <strong>{isCorrect ? "Benar! " : "Belum tepat. "}</strong>
                  {current.explanation}
                  <div style={{ marginTop: ".75rem" }}>
                    <button type="button" className={isCorrect ? "button success-btn" : "button primary"} onClick={next}>
                      {step + 1 < items.length ? "Soal berikutnya" : "Lihat skor"} <Icon name="arrow" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
