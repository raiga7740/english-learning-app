"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";

const speeds = [0.75, 1, 1.25];

function formatTime(value: number) {
  if (!Number.isFinite(value) || value < 0) return "0:00";
  const mins = Math.floor(value / 60);
  const secs = Math.floor(value % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function AudioBar({ src, label }: { src: string; label: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speedIndex, setSpeedIndex] = useState(1);

  if (failed) return <p role="status">Audio belum dapat diputar. Coba lagi nanti.</p>;

  async function togglePlay() {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      try {
        await el.play();
      } catch {
        setFailed(true);
      }
    } else {
      el.pause();
    }
  }

  function seek(nextTime: number) {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = nextTime;
    setCurrent(nextTime);
  }

  function cycleSpeed() {
    const nextIndex = (speedIndex + 1) % speeds.length;
    setSpeedIndex(nextIndex);
    if (audioRef.current) audioRef.current.playbackRate = speeds[nextIndex];
  }

  return (
    <div className="audio-bar" role="group" aria-label={label}>
      <audio
        ref={audioRef}
        preload="none"
        src={src}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
        onError={() => setFailed(true)}
      />
      <button
        type="button"
        className="audio-play"
        onClick={togglePlay}
        aria-label={playing ? `Jeda ${label}` : label}
      >
        <Icon name={playing ? "pause" : "play"} />
      </button>
      <input
        className="audio-track"
        type="range"
        min={0}
        max={duration || 1}
        step={0.1}
        value={Math.min(current, duration || 1)}
        onChange={(event) => seek(Number(event.target.value))}
        aria-label={`Posisi audio untuk ${label}`}
      />
      <span className="audio-time">{formatTime(current)}{duration > 0 ? ` / ${formatTime(duration)}` : ""}</span>
      <button
        type="button"
        className="audio-rate"
        onClick={cycleSpeed}
        aria-label={`Kecepatan putar ${speeds[speedIndex]} kali`}
      >
        {speeds[speedIndex]}x
      </button>
    </div>
  );
}
