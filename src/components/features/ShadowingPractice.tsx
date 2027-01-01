"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/ui/Icon";
import { matchSentence } from "@/lib/shadowing";

type Recognition = {
  lang: string;
  start(): void;
  abort(): void;
  onresult: (event: { results: SpeechRecognitionResultList }) => void;
  onerror: (event: { error: string }) => void;
  onend: () => void;
};
type Recognizer = new () => Recognition;

function getRecognizer() {
  const browser = window as Window & { SpeechRecognition?: Recognizer; webkitSpeechRecognition?: Recognizer };
  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
}
const subscribe = () => () => {};
const unavailable = () => undefined;

export function ShadowingPractice({ examples }: { examples: { en: string; id: string | null }[] }) {
  const Recognizer = useSyncExternalStore(subscribe, getRecognizer, unavailable);
  const active = useRef<Recognition | null>(null);
  const [index, setIndex] = useState(0);
  const [recording, setRecording] = useState(false);
  const [audioFailed, setAudioFailed] = useState(false);
  const [fallback, setFallback] = useState("");
  const [result, setResult] = useState<ReturnType<typeof matchSentence> | null>(null);
  const example = examples[index];

  useEffect(() => () => {
    const session = active.current;
    active.current = null;
    session?.abort();
    window.speechSynthesis?.cancel();
  }, []);

  function listen() {
    try {
      window.speechSynthesis.cancel();
      const voice = new SpeechSynthesisUtterance(example.en);
      voice.lang = "en-US";
      voice.rate = 0.85;
      voice.onerror = event => {
        if (!["interrupted", "canceled"].includes(event.error)) setAudioFailed(true);
      };
      setAudioFailed(false);
      window.speechSynthesis.speak(voice);
    } catch {
      setAudioFailed(true);
    }
  }

  function record() {
    if (!Recognizer) return;
    if (active.current) {
      const session = active.current;
      active.current = null;
      session.abort();
      setRecording(false);
      return;
    }
    window.speechSynthesis?.cancel();
    setResult(null);
    const manual = "Mikrofon belum tersedia. Ulangi kalimat ini sendiri.";
    try {
      const session = new Recognizer();
      session.lang = "en-US";
      active.current = session;
      setRecording(true);
      function finish(transcript = "", message = "") {
        if (active.current !== session) return;
        active.current = null;
        setRecording(false);
        setFallback(message);
        if (!message) setResult(matchSentence(example.en, transcript));
      }
      session.onresult = event => finish(event.results[0]?.[0]?.transcript);
      session.onend = () => finish();
      session.onerror = event => finish("", event.error === "no-speech" ? "" :
        event.error === "not-allowed" ? "Izin mikrofon ditolak. Kamu tetap bisa mengulang sendiri." : manual);
      session.start();
    } catch {
      active.current = null;
      setRecording(false);
      setFallback(manual);
    }
  }

  return (
    <section className="listening-panel grid gap-4 tabular-nums">
      <h2>Dengarkan &amp; ucapkan</h2>
      <div aria-live="polite">
        <p className="text-xl font-bold" lang="en">{example.en}</p>
        {example.id && <p className="text-muted">{example.id}</p>}
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="button secondary" disabled={recording} onClick={listen}>
          <Icon name="volume" /> Dengarkan
        </button>
        {Recognizer && !fallback && (
          <button type="button" className="button primary" onClick={record}>
            <Icon name={recording ? "close" : "mic"} /> {recording ? "Batalkan" : "Rekam suara"}
          </button>
        )}
      </div>
      <div role="status" className="text-muted">
        {audioFailed && <p>Audio belum tersedia. Coba baca kalimat ini dengan lantang.</p>}
        {fallback || (!Recognizer ? "Pengenalan suara belum tersedia. Ulangi kalimat ini sendiri." :
          recording ? "Silakan ucapkan kalimatnya sekarang." :
          result ? (
            <>
              <strong className="text-ink">{result.matched ? "Bagus!" : "Coba lagi perlahan."} {result.matched} dari {result.total} kata terdengar.</strong>
              {result.missing.length > 0 && <p>Coba ucapkan lagi “<span lang="en" className="font-bold">{result.missing.join(", ")}</span>”.</p>}
            </>
          ) : "Dengarkan contohnya, lalu rekam suaramu untuk mengecek kata yang terdengar.")}
      </div>
      {examples.length > 1 && (
        <button type="button" className="text-link justify-self-start" disabled={recording} onClick={() => {
          window.speechSynthesis?.cancel();
          setResult(null);
          setAudioFailed(false);
          setIndex((index + 1) % examples.length);
        }}>Kalimat berikutnya <Icon name="next" /></button>
      )}
    </section>
  );
}
