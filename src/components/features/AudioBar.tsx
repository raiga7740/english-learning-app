"use client";

import { useState } from "react";

export function AudioBar({ src, label }: { src: string; label: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <p role="status">Audio belum dapat diputar. Coba lagi nanti.</p>;
  return <audio controls preload="none" src={src} aria-label={label} onError={() => setFailed(true)} />;
}
