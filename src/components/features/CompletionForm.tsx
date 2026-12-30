"use client";

import { useActionState, useEffect, useRef } from "react";
import { completeLesson } from "@/actions/lessons";

type Props = { slug: string; lessonId: string; activityId: string; completed: boolean };

export function CompletionForm({ slug, lessonId, activityId, completed }: Props) {
  const elapsed = useRef(0);
  const start = useRef<number | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const [error, submit, pending] = useActionState(
    completeLesson.bind(null, slug, lessonId, activityId), "",
  );

  useEffect(() => {
    function track() {
      const now = performance.now();
      if (start.current !== null) elapsed.current += now - start.current;
      start.current = document.hidden ? null : now;
    }
    track();
    document.addEventListener("visibilitychange", track);
    return () => document.removeEventListener("visibilitychange", track);
  }, []);

  function recordDuration() {
    const current = start.current === null ? 0 : performance.now() - start.current;
    if (input.current) input.current.value = String(Math.min(86400, Math.round((elapsed.current + current) / 1000)));
  }

  return (
    <form action={submit} onSubmit={recordDuration} className="finish" aria-busy={pending}>
      <input ref={input} type="hidden" name="duration" defaultValue="0" />
      {completed && <p>Materi sudah selesai. Belajar ulang tetap dihitung dalam waktu belajar tanpa tambahan XP.</p>}
      {error && <p role="alert">{error}</p>}
      <button disabled={pending} className="button primary">
        {pending ? "Menyimpan…" : completed ? "Selesai belajar ulang" : "Tandai Selesai & Lanjut"}
      </button>
    </form>
  );
}
