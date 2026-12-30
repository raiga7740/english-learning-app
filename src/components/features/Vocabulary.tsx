"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { reviewWord } from "@/actions/study";
import { audioSource } from "@/lib/audio";
import { ratings, type Word } from "@/lib/vocabulary";
import { AudioBar } from "./AudioBar";

const date = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });

function Player({ word }: { word: Word }) {
  const src = audioSource(word.audio_url);
  return src ? <AudioBar src={src} label={`Dengarkan ${word.word}`} /> : null;
}

function Flashcard({ word, onSaved, close }: {
  word: Word;
  onSaved: (xp: number) => void;
  close: () => void;
}) {
  const [back, setBack] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const flip = useRef<HTMLButtonElement>(null);
  const elapsed = useRef(0);
  const since = useRef<number | null>(null);

  useEffect(() => {
    flip.current?.focus();
    function track() {
      const now = performance.now();
      if (since.current !== null) elapsed.current += now - since.current;
      since.current = document.hidden ? null : now;
    }
    track();
    document.addEventListener("visibilitychange", track);
    return () => {
      document.removeEventListener("visibilitychange", track);
      since.current = null;
    };
  }, []);

  function rate(quality: number, now: number) {
    const active = since.current === null ? 0 : now - since.current;
    const seconds = Math.max(0, Math.min(300, Math.round((elapsed.current + active) / 1000)));
    setError("");
    start(async () => {
      try {
        const result = await reviewWord(word.id, word.revision, quality, seconds);
        if (result.xp !== undefined) onSaved(result.xp);
        else setError(result.error);
      } catch {
        setError("Periksa koneksi dan coba lagi.");
      }
    });
  }

  return <section aria-busy={pending}>
    <button className="flip" ref={flip} onClick={() => setBack(!back)} disabled={pending}>
      <span className="face" key={String(back)} aria-live="polite">
        <span>{word.level} · <span lang="en">{word.part_of_speech}</span></span>
        <strong lang={back ? "id" : "en"}>{back ? word.meaning_id : word.word}</strong>
        {back ? <>
          <span lang="en">{word.word}</span>
          {word.example_en && <span lang="en">{word.example_en}</span>}
          {word.example_id && <span>{word.example_id}</span>}
        </> : <span>{word.phonetic}</span>}
        <span className="font-bold underline underline-offset-4">{back ? "Lihat kata" : "Balik kartu"}</span>
      </span>
    </button>
    <Player word={word} />
    {back && <fieldset disabled={pending} className="mt-6">
      <legend className="mb-3 font-bold">Seberapa mudah kamu mengingat artinya?</legend>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {ratings.map(({ quality, label }) =>
          <button className="button secondary w-full" key={quality} onClick={event => rate(quality, event.timeStamp)}>{label}</button>)}
      </div>
      <p>Pilih Lagi jika belum ingat. Kartu akan kembali besok.</p>
    </fieldset>}
    {pending && <p role="status">Menyimpan penilaian…</p>}
    {error && <p role="alert">{error} <a href="/vocabulary">Muat ulang</a></p>}
    <button className="button secondary mt-5" disabled={pending} onClick={close}>Akhiri sesi</button>
  </section>;
}

export function Vocabulary({ words }: { words: Word[] }) {
  const router = useRouter();
  const [queue, setQueue] = useState<Word[]>([]);
  const [index, setIndex] = useState(0);
  const [xp, setXp] = useState(0);
  const card = queue[index];
  const ready = words.filter(word => word.state !== "scheduled");
  const due = ready.filter(word => word.state === "due").length;

  function close() {
    setQueue([]);
    setIndex(0);
    setXp(0);
    router.refresh();
  }

  if (queue.length && !card) return <section>
    <h2 role="status">Sesi selesai</h2>
    <p>{index} kartu dinilai. Kamu mendapat {xp} XP.</p>
    <button className="button primary" onClick={close}>Kembali ke daftar</button>
  </section>;

  if (card) return <div className="mx-auto max-w-xl">
    <div className="study-progress">
      <p role="status">Kartu {index + 1} dari {queue.length} · +{xp} XP</p>
      <progress aria-label="Kartu dinilai" value={index} max={queue.length} />
    </div>
    <Flashcard close={close} key={card.id} word={card} onSaved={reward => {
      setXp(xp + reward);
      setIndex(index + 1);
    }} />
  </div>;

  if (!words.length) return <p>Belum ada kosakata. Periksa lagi setelah materi baru terbit.</p>;
  return <>
    <section className="practice">
      <div>
        <h2>{due} kata siap diulang · {ready.length - due} baru</h2>
        <p>{ready.length ? "Dapatkan 1 XP saat pertama kali mengingat setiap kata." : "Semua kartu sudah dinilai. Lihat jadwal berikutnya di bawah."}</p>
      </div>
      {ready.length > 0 && <button className="button primary shrink-0" onClick={() => setQueue(ready)}>Mulai latihan</button>}
    </section>
    <h2 className="mb-4">Daftar kata</h2>
    <ul>{words.map(word => <li className="word vocabulary-row" key={word.id}>
      <div>
        <strong className="text-xl" lang="en">{word.word}</strong> {word.phonetic}
        <p>{word.meaning_id}</p>
        <Player word={word} />
      </div>
      <span className="font-bold text-primary">{word.state === "new" ? "Baru" :
        word.state === "due" ? "Siap diulang" : `Ulas ${date.format(new Date(word.next_review_at!))} WIB`}</span>
    </li>)}</ul>
  </>;
}
