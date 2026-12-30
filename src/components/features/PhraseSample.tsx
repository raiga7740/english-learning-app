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

  function change(step: number) {
    setIndex((current) => (current + step + phrases.length) % phrases.length);
  }

  return (
    <section className="sample" aria-label="Contoh ungkapan bahasa Inggris">
      <div className="sample-heading">
        <span>Percakapan sehari-hari</span>
        <span className="level">A1</span>
      </div>
      <div className="phrase" aria-live="polite" aria-atomic="true">
        <h2 lang="en">{english}</h2>
        <p>{indonesian}</p>
      </div>
      <div className="controls">
        <button aria-label="Ungkapan sebelumnya" onClick={() => change(-1)}>
          <Icon name="previous" />
        </button>
        <span>{index + 1} dari {phrases.length}</span>
        <button aria-label="Ungkapan berikutnya" onClick={() => change(1)}>
          <Icon name="next" />
        </button>
      </div>
    </section>
  );
}
