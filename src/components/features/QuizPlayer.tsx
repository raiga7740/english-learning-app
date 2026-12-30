"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { submitQuiz } from "@/actions/quizzes";
import type { QuizItem } from "@/lib/quiz";

type Props = { quizId: string; items: QuizItem[] };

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
  if (!attempt) return (
    <button className="button primary" onClick={() => setAttempt(crypto.randomUUID())}>
      Mulai kuis
    </button>
  );
  const last = index === items.length - 1;
  return (
    <section aria-busy={pending} className="quiz-player">
      <div className="study-progress">
        <p>Soal {index + 1} dari {items.length}</p>
        <progress aria-label="Posisi soal" value={index + 1} max={items.length} />
      </div>
      <h2 ref={heading} id="question" tabIndex={-1}>{question.prompt}</h2>
      <fieldset key={question.id} aria-labelledby="question" disabled={pending}>
        {question.options.map((option) => (
          <label key={option.id}>
            <input type="radio" name={question.id} value={option.id}
              checked={answers[question.id] === option.id}
              onChange={() => {
                setMessage("");
                setAnswers({ ...answers, [question.id]: option.id });
              }} />
            {option.text}
          </label>
        ))}
      </fieldset>
      {message && <p role="alert">{message}</p>}
      <div className="quiz-actions">
        {index > 0 && (
          <button className="button secondary" disabled={pending}
            onClick={() => { setIndex(index - 1); setMessage(""); }}>Kembali</button>
        )}
        <button className="button primary" disabled={pending || !answers[question.id]}
          onClick={last ? finish : () => setIndex(index + 1)}>
          {pending ? "Mengirim…" : last ? "Kumpulkan" : "Selanjutnya"}
        </button>
      </div>
    </section>
  );
}
