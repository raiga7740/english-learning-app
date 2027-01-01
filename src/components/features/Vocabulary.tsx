"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { reviewWord } from "@/actions/study";
import { audioSource } from "@/lib/audio";
import { ratings, type Word } from "@/lib/vocabulary";
import { Icon } from "@/components/ui/Icon";
import { AudioBar } from "./AudioBar";

const date = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });
const ratingHints: Record<number, string> = {
  1: "Ulangi besok",
  3: "Agak sulit",
  4: "Ingat baik",
  5: "Sangat mudah",
};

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

  return (
    <section aria-busy={pending}>
      <button
        type="button"
        className="flip"
        data-side={back ? "back" : "front"}
        ref={flip}
        onClick={() => setBack(!back)}
        disabled={pending}
      >
        <span className="face" key={String(back)} aria-live="polite">
          <span className="face-meta">
            {word.level} <span aria-hidden="true">·</span> <span lang="en">{word.part_of_speech}</span>
          </span>
          <strong lang={back ? "id" : "en"}>{back ? word.meaning_id : word.word}</strong>
          {back ? (
            <>
              <span lang="en" className="font-bold text-primary-hover">{word.word}</span>
              {word.example_en && <span lang="en" className="text-base font-medium text-ink">{word.example_en}</span>}
              {word.example_id && <span className="text-sm text-muted">{word.example_id}</span>}
            </>
          ) : (
            <span className="text-base font-medium text-muted">{word.phonetic}</span>
          )}
          <span className="face-hint">{back ? "Ketuk untuk melihat kata" : "Ketuk untuk melihat arti"}</span>
        </span>
      </button>
      <Player word={word} />
      {back && word.state === "scheduled" && (
        <div className="mt-4">
          <p>Latihan tambahan ini tidak mengubah jadwal pengulangan.</p>
          <button type="button" className="button primary" onClick={() => onSaved(0)}>Lanjut</button>
        </div>
      )}
      {back && word.state !== "scheduled" && (
        <fieldset disabled={pending} className="mt-5">
          <legend className="mb-3 font-extrabold text-ink">Seberapa mudah kamu mengingat artinya?</legend>
          <div className="rating-grid">
            {ratings.map(({ quality, label }) => (
              <button
                type="button"
                className={`rating-btn rating-${quality}`}
                key={quality}
                onClick={event => rate(quality, event.timeStamp)}
              >
                <span>{label}</span>
                <small>{ratingHints[quality]}</small>
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm">Pilih Lagi jika belum ingat. Kartu akan kembali besok.</p>
        </fieldset>
      )}
      {pending && <p role="status" className="mt-3 font-bold text-primary">Menyimpan penilaian…</p>}
      {error && <p role="alert" className="mt-3">{error} <a href="/vocabulary">Muat ulang</a></p>}
      <button type="button" className="button secondary mt-5" disabled={pending} onClick={close}>
        Akhiri sesi
      </button>
    </section>
  );
}

export function Vocabulary({ words, focused = false }: { words: Word[]; focused?: boolean }) {
  const router = useRouter();
  const [queue, setQueue] = useState<Word[]>(focused ? words : []);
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

  if (focused && !queue.length) {
    return <p role="status">Sesi selesai. Kamu bisa kembali ke ulasan.</p>;
  }

  if (queue.length && !card) {
    return (
      <section className="quiz-score is-pass" style={{ textAlign: "center" }}>
        <span className="stat-chip chip-success" style={{ marginBottom: ".75rem" }}>
          <Icon name="check" /> Sesi selesai
        </span>
        <h2 role="status">{index} kartu {focused ? "sudah dilatih" : "sudah dinilai"}</h2>
        <p>Kamu mendapatkan +{xp} XP dari sesi ini.</p>
        {!focused && <div className="mt-4">
          <button type="button" className="button success-btn" onClick={close}>Kembali ke daftar</button>
        </div>}
      </section>
    );
  }

  if (card) {
    return (
      <div className="mx-auto max-w-xl">
        <div className="study-progress">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p role="status" className="m-0 font-bold text-ink">
              Kartu {index + 1} dari {queue.length}
            </p>
            <span className="stat-chip chip-streak"><Icon name="bolt" /> +{xp} XP</span>
          </div>
          <progress aria-label="Kartu dinilai" value={index} max={queue.length} />
        </div>
        <Flashcard
          close={close}
          key={card.id}
          word={card}
          onSaved={reward => {
            setXp(xp + reward);
            setIndex(index + 1);
          }}
        />
      </div>
    );
  }

  if (!words.length) return <p className="empty-state">Belum ada kata di latihan. Buka materi dan ketuk kata bergaris bawah untuk menyimpannya.</p>;

  return (
    <>
      <section className="practice">
        <div>
          <div className="hero-pills" style={{ marginTop: 0, marginBottom: ".5rem" }}>
            <span className="stat-chip chip-streak">{due} siap diulang</span>
            <span className="stat-chip chip-primary">{ready.length - due} kata baru</span>
          </div>
          <h2>{ready.length ? "Siap melatih ingatanmu?" : "Semua kartu sudah terjadwal"}</h2>
          <p>{ready.length ? "Dapatkan 1 XP saat pertama kali mengingat setiap kata." : "Lihat jadwal ulang berikutnya di daftar kata di bawah."}</p>
        </div>
        {ready.length > 0 && (
          <button type="button" className="button primary shrink-0" onClick={() => setQueue(ready)}>
            <Icon name="cards" /> Mulai latihan
          </button>
        )}
      </section>
      <h2 className="mb-3">Daftar kata</h2>
      <ul className="word-list">
        {words.map(word => (
          <li className="word vocabulary-row" key={word.id}>
            <div>
              <h3 lang="en">{word.word} <span>{word.phonetic}</span></h3>
              <p className="font-semibold text-ink">{word.meaning_id}</p>
              <Player word={word} />
            </div>
            <span className={`stat-chip ${word.state === "due" ? "chip-streak" : word.state === "new" ? "chip-primary" : "chip-success"}`}>
              {word.state === "new"
                ? "Baru"
                : word.state === "due"
                  ? "Siap diulang"
                  : `Ulas ${date.format(new Date(word.next_review_at!))} WIB`}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
