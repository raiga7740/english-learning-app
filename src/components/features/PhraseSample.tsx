"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";

const phrases = [
  { en: "Nice to meet you!", id: "Senang berkenalan denganmu!" },
  { en: "How are you?", id: "Apa kabar?" },
  { en: "See you tomorrow!", id: "Sampai jumpa besok!" },
];

export function PhraseSample() {
  const [index, setIndex] = useState(0);
  const [showMeaning, setShowMeaning] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [audioError, setAudioError] = useState("");
  const active = useRef<SpeechSynthesisUtterance | null>(null);
  const current = phrases[index];

  function speak() {
    const synthesis = window.speechSynthesis;
    if (!synthesis || typeof SpeechSynthesisUtterance === "undefined") {
      setAudioError("Audio tidak didukung di peramban ini.");
      return;
    }
    active.current = null;
    setSpeaking(false);
    setAudioError("");
    try {
      synthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(current.en);
      active.current = utterance;
      utterance.lang = "en-US";
      utterance.rate = 0.9;
      utterance.onstart = () => {
        if (active.current === utterance) setSpeaking(true);
      };
      function finish(failed: boolean) {
        if (active.current !== utterance) return;
        active.current = null;
        setSpeaking(false);
        if (failed) setAudioError("Audio gagal diputar. Coba lagi.");
      }
      utterance.onend = () => finish(false);
      utterance.onerror = () => finish(true);
      synthesis.speak(utterance);
    } catch {
      active.current = null;
      setSpeaking(false);
      setAudioError("Audio gagal diputar. Coba lagi.");
    }
  }

  function nextPhrase() {
    if (active.current) {
      active.current = null;
      window.speechSynthesis?.cancel();
    }
    setAudioError("");
    setSpeaking(false);
    setIndex((index + 1) % phrases.length);
  }

  return (
    <figcaption className="phrase-sample">
      <button
        type="button"
        className="phrase-speak"
        data-speaking={speaking ? "true" : undefined}
        aria-label={`Dengarkan pengucapan ${current.en}`}
        onClick={speak}
      >
        <Icon name="volume" />
      </button>
      <span className="phrase-copy" aria-live="polite" aria-atomic="true">
        <strong lang="en">{current.en}</strong>
        <button
          type="button"
          className="phrase-toggle"
          onClick={() => setShowMeaning(!showMeaning)}
          aria-expanded={showMeaning}
        >
          {showMeaning ? current.id : "Tampilkan arti"}
        </button>
        {audioError && <span role="status">{audioError}</span>}
      </span>
      <button
        type="button"
        className="phrase-next"
        aria-label={`Ungkapan berikutnya. Contoh ${index + 1} dari ${phrases.length}.`}
        onClick={nextPhrase}
      >
        <Icon name="next" />
      </button>
    </figcaption>
  );
}
