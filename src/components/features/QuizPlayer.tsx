"use client";

import { useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { englishChoices, placementId } from "@/lib/practice";
import { submitQuiz, submitReview, checkPair } from "@/actions/quizzes";
import type { QuizItem, QuizAnswer, Option, PairMap } from "@/lib/quiz";
import { QuizPrompt } from "./QuizPrompt";
import { Icon } from "@/components/ui/Icon";

type Props = { quizId: string; items: QuizItem[]; reviewAttempt?: string };
const optionLetters = ["A", "B", "C", "D", "E", "F"];

function WordBank({ options, order, onChange }: {
  options: Option[];
  order: string[];
  onChange: (order: string[]) => void;
}) {
  const [notice, setNotice] = useState("");
  const selected = order.map(id => options.find(option => option.id === id)!);

  const focusToken = useRef<string | null>(null);

  // The token remounts in the other group. Restore focus before the next key event.
  useLayoutEffect(() => {
    if (!focusToken.current) return;
    document.getElementById(focusToken.current)?.focus({ preventScroll: true });
    focusToken.current = null;
  }, [order]);

  function move(option: Option, remove: boolean) {
    const next = remove ? order.filter(id => id !== option.id) : [...order, option.id];
    focusToken.current = `token-${option.id}`;
    onChange(next);
    setNotice(`${option.text} ${remove ? "dikembalikan" : "ditambahkan"}. ${next.length} dari ${options.length} kata.`);
  }

  function chip(option: Option, remove: boolean) {
    return (
      <button type="button" className="quiz-chip" key={option.id} id={`token-${option.id}`}
        aria-pressed={remove} onClick={() => move(option, remove)}>
        <span lang="en">{option.text}</span>
        {remove && <Icon name="close" />}
      </button>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong>Jawabanmu</strong>
        <button type="button" className="button text-action" disabled={!order.length}
          onClick={() => { onChange([]); setNotice("Susunan dikosongkan."); }}>
          <Icon name="refresh" /> Reset
        </button>
      </div>
      <div className="sentence-slot" role="group" aria-label="Susunan jawaban">
        {selected.length ? selected.map(option => chip(option, true)) : "Pilih kata dari bawah."}
      </div>
      <p className="text-sm">Ketuk lagi untuk mengembalikan kata.</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Pilihan kata">
        {options.filter(option => !order.includes(option.id)).map(option => chip(option, false))}
      </div>
      <span role="status" className="sr-only">{notice}</span>
    </>
  );
}

function MatchingPairs({ quizId, question, pairs, onChange }: {
  quizId: string;
  question: Extract<QuizItem, { type: "matching_pairs" }>;
  pairs: PairMap;
  onChange: (pairs: PairMap) => void;
}) {
  const [first, setFirst] = useState<{ option: Option; english: boolean }>();
  const [wrong, setWrong] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [checking, startCheck] = useTransition();
  const matched = Object.keys(pairs);

  useEffect(() => {
    if (!wrong.length) return;
    const timeout = setTimeout(() => setWrong([]), 900);
    return () => clearTimeout(timeout);
  }, [wrong]);

  function choose(option: Option, english: boolean) {
    setWrong([]);
    if (!first || first.english === english) {
      const cancel = first?.option.id === option.id;
      setFirst(cancel ? undefined : { option, english });
      setNotice(cancel ? "Pilihan dibatalkan." : `${option.text} dipilih. Pilih pasangannya.`);
      return;
    }
    const word = english ? option : first.option;
    const meaning = english ? first.option : option;
    startCheck(async () => {
      const correct = await checkPair(quizId, question.id, word.id, meaning.id).catch(() => null);
      if (correct === null) {
        setNotice("Pasangan belum bisa diperiksa. Pilih lagi untuk mencoba ulang.");
        return;
      }
      setFirst(undefined);
      if (correct) {
        onChange({ ...pairs, [word.id]: meaning.id });
        setNotice(`Benar! ${word.text} berarti ${meaning.text}.`);
      } else {
        setWrong([word.id, meaning.id]);
        setNotice(`${word.text} dan ${meaning.text} belum cocok. Coba lagi.`);
      }
    });
  }

  function column(options: Option[], english: boolean) {
    return (
      <div className="grid auto-rows-fr gap-2">
        {options.map(option => {
          const index = english ? matched.indexOf(option.id) : Object.values(pairs).indexOf(option.id);
          const state = index >= 0 ? "correct" : wrong.includes(option.id) ? "wrong" : undefined;
          return (
            <button type="button" className="quiz-chip" key={option.id} data-state={state}
              aria-pressed={first?.option.id === option.id} aria-disabled={checking || index >= 0}
              onClick={() => { if (!checking && index < 0) choose(option, english); }}>
              <span lang={english ? "en" : "id"}>{option.text}</span>
              {index >= 0 && <span className="inline-flex items-center"><Icon name="check" />
                <span className="sr-only">Pasangan </span>{index + 1}</span>}
              {state === "wrong" && <Icon name="close" />}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-2 text-sm text-muted font-bold">
        <span>Inggris</span><span>Indonesia</span>
        {column(question.options, true)}
        {column(question.meanings, false)}
      </div>
      <div role="status" className="mt-2 text-sm font-semibold">
        {matched.length} dari {question.options.length} pasangan. {checking ? "Memeriksa…" : notice}
      </div>
    </>
  );
}

export function QuizPlayer({ quizId, items, reviewAttempt }: Props) {
  const placement = quizId === placementId;
  const router = useRouter();
  const [attempt, setAttempt] = useState("");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, QuizAnswer>>({});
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
        const error = reviewAttempt
          ? await submitReview(reviewAttempt, attempt, answers)
          : await submitQuiz(quizId, attempt, answers, seconds);
        if (error) setMessage(error);
        else if (reviewAttempt) router.replace(`/review?session=${attempt}`);
        else if (placement) router.replace(`/placement?attempt=${attempt}`);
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
        <Icon name="play" /> {reviewAttempt ? "Ulangi soal" : placement ? "Mulai tes" : "Mulai kuis"}
      </button>
    );
  }
  const answer = answers[question.id];
  const complete = typeof answer === "string" || (answer && Object.keys(answer).length === question.options.length);
  function update(value: QuizAnswer) {
    setMessage("");
    setAnswers(previous => ({ ...previous, [question.id]: value }));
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
      <h2 ref={heading} id="question" tabIndex={-1}>
        <QuizPrompt id={question.id} text={question.prompt} />
      </h2>
      <fieldset key={question.id} aria-labelledby="question" disabled={pending}>
        {question.type === "word_bank" ? (
          <WordBank options={question.options} order={Array.isArray(answer) ? answer : []} onChange={update} />
        ) : question.type === "matching_pairs" ? (
          <MatchingPairs quizId={quizId} question={question} onChange={update}
            pairs={typeof answer === "object" && !Array.isArray(answer) ? answer : {}} />
        ) : question.options.map((option, optIndex) => (
          <label key={option.id}>
            <input
              type="radio"
              name={question.id}
              value={option.id}
              checked={answer === option.id}
              onChange={() => update(option.id)}
              onKeyDown={event => { if (event.key === "Enter") update(option.id); }}
            />
            <span className="option-key" aria-hidden="true">{optionLetters[optIndex] ?? optIndex + 1}</span>
            <span lang={englishChoices(quizId, question.id) ? "en" : "id"}>{option.text}</span>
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
          disabled={pending || !complete}
          onClick={last ? finish : () => setIndex(index + 1)}
        >
          {pending ? "Mengirim…" : last ? "Kumpulkan jawaban" : "Selanjutnya"}
          {!pending && <Icon name={last ? "check" : "arrow"} />}
        </button>
      </div>
    </section>
  );
}
