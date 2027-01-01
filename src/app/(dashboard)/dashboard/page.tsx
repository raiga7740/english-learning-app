import { levelLabel } from "@/lib/levels";
import { LevelProgress } from "@/components/features/LevelProgress";
import { getCurriculum } from "@/lib/courses";
import { reviewQueue } from "@/lib/practice";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { StudyHeader } from "@/components/features/StudyHeader";
import { GoalForm } from "@/components/features/GoalForm";
import { Icon } from "@/components/ui/Icon";
import { logout } from "@/actions/auth";
import { requireUser } from "@/lib/supabase/server";
import { duration } from "@/lib/vocabulary";

type Props = { searchParams: Promise<{ notice?: string }> };
const activities = {
  lesson: { label: "Materi", icon: "book", tone: "chip-primary" },
  quiz: { label: "Kuis", icon: "checkBox", tone: "chip-success" },
  vocab_review: { label: "Kosakata", icon: "cards", tone: "chip-streak" },
} as const;
const timestamp = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta",
});
type Progress = {
  name: string | null;
  level: string;
  xp: number;
  streak: number;
  longest: number;
  goal: number;
  seconds: number;
  words: { due: number; new: number };
  courses: { slug: string; title: string; percent: number }[];
  recent: {
    id: string; activity_type: keyof typeof activities; title: string | null;
    created_at: string; duration_seconds: number; xp_earned: number;
  }[];
};

export const metadata = { title: "Dasbor belajar" };

export default async function Dashboard({ searchParams }: Props) {
  const { client, user } = await requireUser();
  const [{ data, error }, queue, { courses, summaries }, profile] = await Promise.all([
    client.rpc("learning_dashboard"), client.rpc("review_queue"), getCurriculum(client),
    client.from("profiles").select("onboarding_destination").eq("id", user.id).single(),
  ]);
  const practice = queue.error ? null : reviewQueue(queue.data);
  if (error || !data) throw new Error("Progres belum dapat dimuat.");
  const report: Progress = data;
  const { notice } = await searchParams;
  const skipped = profile.data?.onboarding_destination === null && !report.recent.length
    && !report.words.new && !report.words.due && !report.courses.length;
  const target = report.goal * 60;
  const goalReached = report.seconds >= target;
  const nextCourse = report.courses
    .map(enrolled => courses.find(course => course.slug === enrolled.slug))
    .find(course => course && course.completed < course.total)
    ?? courses.find(course => course.completed < course.total);
  const percent = nextCourse ? Math.round(nextCourse.completed * 10000 / nextCourse.total) / 100 : 0;
  return (
    <>
      <StudyHeader signedIn section="dashboard" />
      <main id="konten" tabIndex={-1} className="study tabular-nums">
        <div className="dashboard-top">
          <div className="page-heading">
            <h1>Halo{report.name ? `, ${report.name}` : ""}!</h1>
            <p>Lihat progresmu dan lanjutkan sesi belajar hari ini.</p>
          </div>
          <div className="dashboard-chips">
            <span className="stat-chip chip-streak"><Icon name="flame" /> {report.streak} hari</span>
            <span className="stat-chip chip-primary"><Icon name="bolt" /> {report.xp.toLocaleString("id-ID")} XP</span>
          </div>
        </div>

        <section className="practice dashboard-next">
          <div className="dashboard-next-body">
            <span className="stat-chip chip-primary" style={{ marginBottom: ".5rem" }}>
              <Icon name="level" /> {levelLabel(nextCourse?.level ?? report.level)}
            </span>
            <h2>{nextCourse?.title ?? "Belajar bahasa Inggris"}</h2>
            <p>{nextCourse ? `${percent.toLocaleString("id-ID")}% materi selesai` : "Pilih kursus untuk sesi belajarmu berikutnya."}</p>
            {nextCourse && (
              <div className="study-progress" style={{ marginBottom: 0 }}>
                <progress
                  className={percent >= 100 ? "is-complete" : undefined}
                  aria-label={`Progres ${nextCourse.title}`}
                  value={percent}
                  max={100}
                />
              </div>
            )}
          </div>
          <ButtonLink href={nextCourse ? `/courses/${nextCourse.slug}` : "/courses"}>
            {nextCourse ? (percent > 0 ? "Lanjutkan kursus" : "Mulai kursus") : "Lihat kursus"} <Icon name="arrow" />
          </ButtonLink>
        </section>

        <nav aria-label="Latihan pribadi" className="grid gap-3 mb-5 sm:grid-cols-2">
          <Link className="lesson-row" href="/placement">
            <span className="lesson-index"><Icon name="level" /></span>
            <span className="lesson-description">
              <strong>{skipped ? "Belum yakin mulai dari mana?" : "Tes penempatan"}</strong>
              <small>{skipped ? "Ikuti tes penempatan · 10 soal" : "Temukan titik awal di A1 atau A2"}</small>
            </span>
            <Icon name="next" />
          </Link>
          <Link className="lesson-row" href="/review">
            <span className="lesson-index"><Icon name="refresh" /></span>
            <span className="lesson-description">
              <strong>Ulangi Kesalahan</strong>
              <small>{practice ? `${practice.questions.length} soal kuis · ${practice.wordIds.size} kata untuk diulang` : "Jumlah latihan belum tersedia"}</small>
            </span>
            <Icon name="next" />
          </Link>
        </nav>

        <LevelProgress levels={summaries} />

        <section className="study-progress progress-panel">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2>Belajar hari ini</h2>
            {goalReached && (
              <span className="stat-chip chip-success"><Icon name="check" /> Target tercapai</span>
            )}
          </div>
          <p>{duration(report.seconds)} dari {report.goal} menit (WIB)</p>
          <progress
            className={goalReached ? "is-complete" : undefined}
            aria-label="Target belajar harian"
            value={Math.min(target, report.seconds)}
            max={target}
          />
          <GoalForm goal={report.goal} />
        </section>

        <dl className="stats-grid">
          <div className="stat-tile">
            <dt><Icon name="level" /> Tingkat</dt>
            <dd>{report.level === "A1" ? "A1" : report.level}</dd>
          </div>
          <div className="stat-tile">
            <dt><Icon name="bolt" /> Total XP</dt>
            <dd>{report.xp.toLocaleString("id-ID")}</dd>
          </div>
          <div className="stat-tile">
            <dt><Icon name="flame" /> Beruntun</dt>
            <dd>{report.streak} hari</dd>
          </div>
          <div className="stat-tile">
            <dt><Icon name="clock" /> Rekor terbaik</dt>
            <dd>{report.longest} hari</dd>
          </div>
        </dl>

        <section className="practice practice-secondary">
          <div>
            <h2>Latihan kosakata</h2>
            <p>{report.words.due} kata siap diulang dan {report.words.new} kata baru</p>
          </div>
          <ButtonLink href="/vocabulary" variant="secondary"><Icon name="cards" /> Buka kosakata</ButtonLink>
        </section>

        <div className="grid md:grid-cols-2 gap-8 my-8">
          <section className="progress-panel">
            <h2 className="mb-4">Kursus saya</h2>
            {!report.courses.length && <p>Mulai materi pertama untuk melihat progres kursusmu.</p>}
            {report.courses.map(course => (
              <div key={course.slug} className="study-progress my-4">
                <div className="flex justify-between gap-3 mb-1">
                  <Link href={`/courses/${course.slug}`} className="text-link">{course.title}</Link>
                  <span className="font-bold text-sm">{course.percent.toLocaleString("id-ID")}%</span>
                </div>
                <progress
                  className={course.percent >= 100 ? "is-complete" : undefined}
                  value={course.percent}
                  max={100}
                  aria-label={course.title}
                />
              </div>
            ))}
            <div className="mt-4">
              <ButtonLink href="/courses" variant="secondary">Lihat semua kursus</ButtonLink>
            </div>
          </section>

          <section className="progress-panel">
            <h2 className="mb-3">Aktivitas terakhir</h2>
            {!report.recent.length && <p>Belum ada aktivitas belajar.</p>}
            <ol className="divide-y divide-line">
              {report.recent.map(item => {
                const meta = activities[item.activity_type];
                return (
                  <li key={item.id} className="activity-row">
                    <span className={`activity-icon ${meta.tone}`} aria-hidden="true">
                      <Icon name={meta.icon} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <strong className="block text-sm font-extrabold text-ink">
                        {meta.label}{item.title ? ` — ${item.title}` : ""}
                      </strong>
                      <p className="text-xs m-0">
                        <time dateTime={item.created_at}>{timestamp.format(new Date(item.created_at))} WIB</time>
                        {" · "}{duration(item.duration_seconds)}
                        {" · "}<span className="font-bold text-streak">+{item.xp_earned} XP</span>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>

        <div className="dashboard-footer-bar">
          {notice === "logout" && <p role="alert" className="mr-auto">Belum berhasil keluar. Coba lagi.</p>}
          <form action={logout}>
            <button type="submit" className="button secondary">
              <Icon name="logout" /> Keluar
            </button>
          </form>
        </div>
      </main>
    </>
  );
}
