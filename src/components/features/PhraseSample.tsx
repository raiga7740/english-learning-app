"use client";

import { useState } from "react";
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
  const current = phrases[index];

  function speak() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(current.en);
    utterance.lang = "en-US";
    utterance.rate = 0.9;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }

  function nextPhrase() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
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
