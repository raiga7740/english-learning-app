import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { levelLabel, type LevelSummary } from "@/lib/levels";

export function LevelBar({ level }: { level: LevelSummary }) {
  return (
    <div className="study-progress my-0 tabular-nums">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <span className="text-sm text-muted">{level.completed} dari {level.total} materi selesai</span>
        <strong className={level.complete ? "text-success-hover" : "text-primary"}>
          {level.percent.toLocaleString("id-ID")}%
        </strong>
      </div>
      <progress className={level.complete ? "is-complete" : undefined} aria-label={`Progres ${level.code}`}
        max={level.total || 1} value={level.completed} />
    </div>
  );
}

export function LevelProgress({ levels }: { levels: LevelSummary[] }) {
  const [a1, a2] = levels;
  return (
    <section className="progress-panel my-5">
      <h2>Progres jenjang</h2>
      <div className="grid gap-5 mt-3 sm:grid-cols-2">
        {levels.map(level => (
          <div key={level.code}>
            <Link className="text-link" href={`/courses?level=${level.code}`}>
              {levelLabel(level.code)} <Icon name="next" />
            </Link>
            {level.total ? <LevelBar level={level} /> : <p>Materi belum tersedia.</p>}
            {level.complete && (
              <Link className="text-link" href={`/profile/certificates/${level.code}`} prefetch={false}>
                Lihat ringkasan {level.code} <Icon name="next" />
              </Link>
            )}
          </div>
        ))}
      </div>
      {a1.complete && a2.total > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-success-soft px-4 py-2 text-success-hover">
          <strong className="flex gap-2 items-center"><Icon name="check" />
            {a2.complete ? "Semua materi A1 dan A2 selesai!" : "Hebat, semua materi A1 selesai!"}
          </strong>
          {!a2.complete && <Link className="text-link" href="/courses?level=A2">Lanjut ke A2 · Dasar <Icon name="arrow" /></Link>}
        </div>
      )}
    </section>
  );
}
