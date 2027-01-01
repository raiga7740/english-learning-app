import { currentLevel } from "@/lib/levels";
import { LevelProgress } from "@/components/features/LevelProgress";
import { getCurriculum } from "@/lib/courses";
import { getBadges } from "@/lib/badges";
import { placementId } from "@/lib/practice";
import Link from "next/link";
import { ProfileForm } from "@/components/features/ProfileForm";
import { StudyHeader } from "@/components/features/StudyHeader";
import { Icon } from "@/components/ui/Icon";
import { activityCalendar, historyPage, studyDates } from "@/lib/profile";
import { requireUser } from "@/lib/supabase/server";
import { duration } from "@/lib/vocabulary";

export const metadata = { title: "Profil belajar" };

const timestamp = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta",
});
const dayLabel = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });
const pageSize = 10;

type Props = { searchParams: Promise<{ halaman?: string | string[] }> };
type Attempt = {
  id: string;
  quiz_id: string;
  quizzes: { title: string } | null;
  score_percent: number | null;
  is_passed: boolean | null;
  submitted_at: string;
  threshold: number | null;
};

export default async function Profile({ searchParams }: Props) {
  const { client, user } = await requireUser();
  const page = historyPage((await searchParams).halaman);
  const start = (page - 1) * pageSize;
  const dates = studyDates(new Date());
  const [dashboard, mastered, days, history, best, placement, { summaries, completedCount }] = await Promise.all([
    client.rpc("learning_dashboard"),
    client.from("user_vocabulary_progress").select("vocabulary_id", { head: true, count: "exact" })
      .eq("user_id", user.id).eq("status", "mastered"),
    activityCalendar(dates, async (offset, end) => {
      const { data, error } = await client.from("study_activity_logs")
        .select("activity_date,duration_seconds").eq("user_id", user.id)
        .gte("activity_date", dates[0]).lte("activity_date", dates[29])
        .order("activity_date").order("id").range(offset, end);
      if (error) throw new Error("Aktivitas belum dapat dimuat.");
      return data;
    }),
    client.from("quiz_attempts")
      .select("id,quiz_id,quizzes(title),score_percent,is_passed,submitted_at,threshold:review->threshold")
      .eq("user_id", user.id).not("submitted_at", "is", null)
      .order("submitted_at", { ascending: false }).order("id")
      .range(start, start + pageSize).overrideTypes<Attempt[], { merge: false }>(),
    client.from("quiz_attempts").select("score_percent")
      .eq("user_id", user.id).neq("quiz_id", placementId).not("submitted_at", "is", null)
      .order("score_percent", { ascending: false, nullsFirst: false }).limit(1).maybeSingle(),
    client.from("quiz_attempts").select("id").eq("user_id", user.id)
      .eq("quiz_id", placementId).not("submitted_at", "is", null).limit(1).maybeSingle(),
    getCurriculum(client),
  ]);
  if (dashboard.error || !dashboard.data || mastered.error || history.error
    || best.error || placement.error) {
    throw new Error("Profil belum dapat dimuat.");
  }
  const level = currentLevel(summaries);
  const { name, xp, streak, longest, goal } = dashboard.data;
  const badges = getBadges({
    finishedLevels: summaries.filter(level => level.complete).map(level => level.code),
    completed: completedCount, mastered: mastered.count ?? 0,
    bestScore: best.data?.score_percent ?? 0, longest, placed: Boolean(placement.data),
  });
  const activeDays = days.filter(day => day.active).length;
  const seconds = days.reduce((sum, day) => sum + day.seconds, 0);
  const firstColumn = (new Date(dates[0]).getUTCDay() + 6) % 7 + 1;

  return (
    <>
      <StudyHeader signedIn section="profile" />
      <main id="konten" tabIndex={-1} className="study tabular-nums">
        <div className="flex items-center gap-4">
          <span className="level-mark" aria-label={`Tingkat ${level}`}>{level}</span>
          <div className="min-w-0">
            <h1>{name || "Profil saya"}</h1>
            <p>Target belajar {goal} menit per hari</p>
          </div>
        </div>
        <dl className="stats-grid">
          <div className="stat-tile">
            <dt><Icon name="bolt" /> Total XP</dt><dd>{xp.toLocaleString("id-ID")}</dd>
          </div>
          <div className="stat-tile">
            <dt><Icon name="flame" /> Beruntun</dt><dd>{streak} hari</dd>
          </div>
          <div className="stat-tile">
            <dt><Icon name="level" /> Rekor terbaik</dt><dd>{longest} hari</dd>
          </div>
          <div className="stat-tile">
            <dt><Icon name="cards" /> Kata dikuasai</dt><dd>{mastered.count?.toLocaleString("id-ID")}</dd>
          </div>
        </dl>

        <LevelProgress levels={summaries} />

        <div className="grid gap-5 md:grid-cols-2">
          <section className="progress-panel">
            <h2>Aktivitas 30 hari terakhir</h2>
            <p>{activeDays} hari aktif · {duration(seconds)}</p>
            <p className="text-sm">{dayLabel.format(new Date(dates[0]))} – {dayLabel.format(new Date(dates[29]))} WIB</p>
            <div className="mt-4 grid grid-cols-7 gap-1 text-center text-sm font-bold">
              {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map(day => (
                <span key={day} className="text-muted" aria-hidden="true">{day}</span>
              ))}
              {days.map(({ date, active, seconds }, index) => {
                const label = dayLabel.format(new Date(date));
                const detail = active ? `Aktif, ${duration(seconds)}` : "Tidak ada aktivitas";
                return (
                  <time key={date} dateTime={date} title={`${label} · ${detail}`}
                    aria-current={index === 29 ? "date" : undefined}
                    style={index === 0 ? { gridColumnStart: firstColumn } : undefined}
                    className={`study-day ${active ? "bg-primary text-surface" : "bg-canvas text-muted"}`}>
                    <span aria-hidden="true">{Number(date.slice(-2))}</span>
                    <span className="sr-only">{label}, {detail}</span>
                  </time>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold">
              <span className="flex items-center gap-2"><span className="size-3 rounded-sm bg-primary" />Hari aktif</span>
              <span className="flex items-center gap-2"><span className="size-3 rounded-sm border-2 border-ink" />Hari ini</span>
            </div>
          </section>
          <ProfileForm name={name ?? ""} goal={goal} />
        </div>

        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2>Lencana pencapaian</h2>
            <span className="font-bold text-muted">{badges.filter(b => b.earned).length} dari {badges.length} diraih</span>
          </div>
          <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {badges.map(badge => (
              <li key={badge.name} className="flex items-center gap-3">
                <span className={`grid size-12 shrink-0 place-items-center rounded-full border ${badge.earned
                  ? "border-streak-border bg-streak-soft text-streak" : "border-line bg-surface text-muted"}`}>
                  <Icon name={badge.icon} />
                </span>
                <div>
                  <strong>{badge.name}</strong>
                  <p className="text-sm text-muted">{badge.goal}</p>
                  {badge.earned && <span className="flex items-center gap-1 text-sm font-bold text-success-hover">
                    <Icon name="check" /> Diraih
                  </span>}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-8 scroll-mt-32" id="riwayat">
          <h2 className="mb-4">Riwayat kuis</h2>
          {!history.data.length && (page === 1 ? (
            <div className="empty-state">
              <p>Selesaikan kuis di kursusmu untuk melihat hasilnya di sini.</p>
              <Link className="text-link" href="/courses">Lihat kursus <Icon name="arrow" /></Link>
            </div>
          ) : <Link className="text-link" href="/profile#riwayat">Lihat hasil terbaru</Link>)}
          <ol className="divide-y divide-line">
            {history.data.slice(0, pageSize).map(attempt => {
              const url = `/quizzes/${attempt.quiz_id}`;
              return (
                <li key={attempt.id} className="flex flex-wrap items-center gap-3 py-4">
                  <div className="min-w-0 flex-auto basis-full sm:basis-52">
                    <h3>{attempt.quizzes?.title ?? "Kuis sudah tidak tersedia"}</h3>
                    <time className="text-sm text-muted" dateTime={attempt.submitted_at}>
                      {timestamp.format(new Date(attempt.submitted_at))} WIB
                    </time>
                  </div>
                  <span className={`stat-chip ${attempt.is_passed ? "chip-success text-success-hover" : "chip-streak"}`}>
                    {attempt.score_percent !== null && `${attempt.score_percent.toLocaleString("id-ID")}% · `}
                    {attempt.quiz_id === placementId ? "Selesai" : attempt.is_passed === null ? "Belum dinilai" : attempt.is_passed ? "Lulus" : "Belum lulus"}
                  </span>
                  {attempt.quizzes && (
                    <div className="ml-auto flex items-center gap-3">
                      {attempt.threshold != null && (
                        <Link className="text-link min-w-11" prefetch={false} href={`${url}?attempt=${attempt.id}`}>Tinjau</Link>
                      )}
                      <Link className="button secondary" prefetch={false} href={url}><Icon name="refresh" /> Ulangi</Link>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          <nav aria-label="Halaman riwayat kuis" className="flex flex-wrap justify-between gap-3">
            {page > 1 && <Link className="text-link" href={`/profile?halaman=${page - 1}#riwayat`}>Lebih baru</Link>}
            {history.data.length > pageSize && (
              <Link className="text-link ml-auto" href={`/profile?halaman=${page + 1}#riwayat`}>Lebih lama</Link>
            )}
          </nav>
        </section>
      </main>
    </>
  );
}
