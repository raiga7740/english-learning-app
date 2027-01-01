"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { saveWord } from "@/actions/study";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Icon } from "@/components/ui/Icon";
import { audioSource } from "@/lib/audio";
import type { Word } from "@/lib/vocabulary";

type LessonWord = Omit<Word, "state" | "level" | "revision" | "next_review_at">;

function Pronunciation({ word }: { word: LessonWord }) {
  const [message, setMessage] = useState("");
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);

  function listen() {
    stop.current?.();
    setMessage("");
    const failed = () => setMessage("Audio gagal diputar. Coba lagi.");
    function speak() {
      if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") {
        setMessage("Pelafalan tidak didukung di peramban ini.");
        return;
      }
      try {
        const voice = new SpeechSynthesisUtterance(word.word);
        voice.lang = "en-US";
        voice.rate = 0.9;
        voice.onerror = failed;
        voice.onend = () => { stop.current = null; };
        stop.current = () => {
          voice.onend = voice.onerror = null;
          window.speechSynthesis.cancel();
        };
        window.speechSynthesis.speak(voice);
      } catch {
        failed();
      }
    }

    const src = audioSource(word.audio_url);
    if (!src) return speak();
    const audio = new Audio(src);
    let cancelled = false;
    stop.current = () => {
      cancelled = true;
      audio.pause();
    };
    audio.play().catch(() => { if (!cancelled) speak(); });
  }

  return (
    <>
      <button type="button" className="word-control bg-soft text-primary-hover"
        aria-label={`Dengarkan pelafalan ${word.word}`} onClick={listen}>
        <Icon name="volume" />
      </button>
      {message && <span className="basis-full text-sm text-danger" role="status">{message}</span>}
    </>
  );
}

function SaveButton({ id, saved, onSaved }: { id: string; saved: boolean; onSaved: () => void }) {
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  function save() {
    setError("");
    start(async () => {
      try {
        const result = await saveWord(id);
        if (result.error) setError(result.error);
        else onSaved();
      } catch {
        setError("Periksa koneksi dan coba lagi.");
      }
    });
  }

  return (
    <div role="status" aria-live="polite">
      <button type="button" className={`button ${saved ? "chip-success" : "primary"}`}
        disabled={pending || saved} onClick={save}>
        <Icon name={saved ? "check" : "cards"} />
        {saved ? "Sudah di latihan" : pending ? "Menyimpan…" : "Simpan ke latihan"}
      </button>
      {error && <div className="mt-2 text-danger">{error}</div>}
    </div>
  );
}

export function LessonVocabulary({ children, words, savedIds }: {
  children: ReactNode;
  words: LessonWord[];
  savedIds: string[] | null;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [word, setWord] = useState<LessonWord>();
  const [added, setAdded] = useState<string[]>([]);
  return (
    <main className="study reader" id="konten" tabIndex={-1} onClick={event => {
      const target = event.target;
      if (!(target instanceof HTMLButtonElement) || !target.dataset.wordId) return;
      const entry = words.find(item => item.id === target.dataset.wordId);
      if (!entry) return;
      trigger.current = target;
      setWord(entry);
    }}>
      {children}
      {word && (
        <dialog className="word-dialog" aria-labelledby="word-title"
          ref={node => {
            dialog.current = node;
            if (node && !node.open) node.showModal();
          }}
          onClick={event => {
            if (event.target === event.currentTarget) event.currentTarget.close();
          }}
          onClose={() => {
            setWord(undefined);
            trigger.current?.focus();
          }}>
          <div className="grid gap-4 p-5">
            <div className="flex items-start justify-between gap-2">
              <div lang="en">
                <h2 id="word-title">{word.word}</h2>
                <div className="mt-1 text-muted">{word.phonetic} <i>{word.part_of_speech}</i></div>
              </div>
              <button className="word-control" type="button" aria-label="Tutup"
                onClick={() => dialog.current?.close()}><Icon name="close" /></button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <strong className="flex-1 text-lg">{word.meaning_id}</strong>
              <Pronunciation word={word} />
            </div>
            {(word.example_en || word.example_id) && (
              <div className="border-t border-line pt-4">
                {word.example_en && <div className="font-semibold" lang="en">{word.example_en}</div>}
                {word.example_id && <div className="mt-1 text-muted">{word.example_id}</div>}
              </div>
            )}
            {savedIds === null ? <ButtonLink href="/login">Masuk untuk menyimpan</ButtonLink> : (
              <SaveButton id={word.id} saved={savedIds.includes(word.id) || added.includes(word.id)}
                onSaved={() => setAdded(previous => [...previous, word.id])} />
            )}
          </div>
        </dialog>
      )}
    </main>
  );
}
