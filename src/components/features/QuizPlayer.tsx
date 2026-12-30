"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { submitQuiz } from "@/actions/quizzes";
import type { QuizItem } from "@/lib/quiz";
import { Icon } from "@/components/ui/Icon";

type Props = { quizId: string; items: QuizItem[] };
const optionLetters = ["A", "B", "C", "D", "E", "F"];

export function QuizPlayer({ quizId, items }: Props) {
  const router = useRouter();
  const [attempt, setAttempt] = useState("");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);
  const elapsed = useRef(0);
  const visibleSince = useRef<number | null>(null);
  const question = items[index];

  useEffect(() => {
    if (!attempt) return;
    function track() {
      const now = performance.now();
      if (visibleSince.current !== null) elapsed.current += now - visibleSince.current;
      visibleSince.current = document.hidden ? null : now;
    }
    track();
    document.addEventListener("visibilitychange", track);
    return () => document.removeEventListener("visibilitychange", track);
  }, [attempt]);

  useEffect(() => {
    if (attempt) heading.current?.focus();
  }, [index, attempt]);

  function finish() {
    const active = visibleSince.current === null ? 0 : performance.now() - visibleSince.current;
    const seconds = Math.min(86400, Math.round((elapsed.current + active) / 1000));
    setMessage("");
    startTransition(async () => {
      try {
        const error = await submitQuiz(quizId, attempt, answers, seconds);
        if (error) setMessage(error);
        else router.replace(`/quizzes/${quizId}?attempt=${attempt}`);
      } catch {
        setMessage("Koneksi terputus. Periksa jaringan dan kirim ulang jawabanmu.");
      }
    });
  }

  if (!items.length) return <p>Soal belum tersedia. Silakan kembali nanti.</p>;
  if (!attempt) {
    return (
      <button type="button" className="button primary" onClick={() => setAttempt(crypto.randomUUID())}>
        <Icon name="play" /> Mulai kuis
      </button>
    );
  }
  const last = index === items.length - 1;
  return (
    <section aria-busy={pending} className="quiz-player">
      <div className="study-progress">
        <div className="flex items-center justify-between gap-2">
          <p className="m-0 font-bold text-ink">Soal {index + 1} dari {items.length}</p>
          <span className="stat-chip chip-primary">{Math.round(((index + 1) / items.length) * 100)}%</span>
        </div>
        <progress aria-label="Posisi soal" value={index + 1} max={items.length} />
      </div>
      <h2 ref={heading} id="question" tabIndex={-1}>{question.prompt}</h2>
      <fieldset key={question.id} aria-labelledby="question" disabled={pending}>
        {question.options.map((option, optIndex) => (
          <label key={option.id}>
            <input
              type="radio"
              name={question.id}
              value={option.id}
              checked={answers[question.id] === option.id}
              onChange={() => {
                setMessage("");
                setAnswers({ ...answers, [question.id]: option.id });
              }}
            />
            <span className="option-key" aria-hidden="true">{optionLetters[optIndex] ?? optIndex + 1}</span>
            <span>{option.text}</span>
          </label>
        ))}
      </fieldset>
      {message && <p role="alert" className="mt-3">{message}</p>}
      <div className="quiz-actions">
        {index > 0 && (
          <button
            type="button"
            className="button secondary"
            disabled={pending}
            onClick={() => { setIndex(index - 1); setMessage(""); }}
          >
            <Icon name="previous" /> Kembali
          </button>
        )}
        <button
          type="button"
          className={last ? "button success-btn" : "button primary"}
          disabled={pending || !answers[question.id]}
          onClick={last ? finish : () => setIndex(index + 1)}
        >
          {pending ? "Mengirim…" : last ? "Kumpulkan jawaban" : "Selanjutnya"}
          {!pending && <Icon name={last ? "check" : "arrow"} />}
        </button>
      </div>
    </section>
  );
}
