"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";

const phrases = [
  ["Nice to meet you!", "Senang berkenalan denganmu!"],
  ["How are you?", "Apa kabar?"],
  ["See you tomorrow!", "Sampai jumpa besok!"],
];

export function PhraseSample() {
  const [index, setIndex] = useState(0);
  const [english, indonesian] = phrases[index];

  return (
    <figcaption className="phrase-sample">
      <span className="phrase-icon"><Icon name="chat" /></span>
      <span className="phrase-copy" aria-live="polite" aria-atomic="true">
        <strong lang="en">{english}</strong>
        <span>{indonesian}</span>
      </span>
      <button
        type="button"
        className="phrase-next"
        aria-label={`Ungkapan berikutnya. Contoh ${index + 1} dari ${phrases.length}.`}
        onClick={() => setIndex((index + 1) % phrases.length)}
      >
        <Icon name="next" />
      </button>
    </figcaption>
  );
}
