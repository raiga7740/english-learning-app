import Link from "next/link";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { StudyHeader } from "@/components/features/StudyHeader";
import { GoalForm } from "@/components/features/GoalForm";
import { Icon } from "@/components/ui/Icon";
import { logout } from "@/actions/auth";
import { requireUser } from "@/lib/supabase/server";
import { duration } from "@/lib/vocabulary";

type Props = { searchParams: Promise<{ notice?: string }> };
const activities = { lesson: "Materi", quiz: "Kuis", vocab_review: "Kosakata" };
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
  const { client } = await requireUser();
  const { data, error } = await client.rpc("learning_dashboard");
  if (error || !data) throw new Error("Progres belum dapat dimuat.");
  const report: Progress = data;
  const { notice } = await searchParams;
  const target = report.goal * 60;
  const nextCourse = report.courses.find(course => course.percent < 100);
  return <>
    <StudyHeader signedIn section="dashboard" />
    <main id="konten" tabIndex={-1} className="study tabular-nums">
      <div className="page-heading">
        <h1>Halo{report.name ? `, ${report.name}` : ""}!</h1>
        <p>Lihat progresmu dan pilih sesi belajar hari ini.</p>
      </div>
      <section className="practice dashboard-next">
        <div>
          <h2>{nextCourse?.title ?? "Belajar bahasa Inggris"}</h2>
          <p>{nextCourse ? `${nextCourse.percent.toLocaleString("id-ID")}% materi selesai` : "Pilih kursus untuk sesi belajarmu berikutnya."}</p>
        </div>
        <ButtonLink href={nextCourse ? `/courses/${nextCourse.slug}` : "/courses"}>
          {nextCourse ? (nextCourse.percent > 0 ? "Lanjutkan kursus" : "Mulai kursus") : "Lihat kursus"} <Icon name="arrow" />
        </ButtonLink>
      </section>
      <section className="study-progress progress-panel">
        <h2>Belajar hari ini</h2>
        <p>{duration(report.seconds)} dari {report.goal} menit (WIB){report.seconds >= target && " · Target tercapai!"}</p>
        <progress aria-label="Target belajar harian" value={Math.min(target, report.seconds)} max={target} />
        <GoalForm goal={report.goal} />
      </section>
      <dl className="stats">
        <div><dt>Tingkat</dt><dd>{report.level === "A1" ? "Pemula (A1)" : report.level}</dd></div>
        <div><dt>Total XP</dt><dd>{report.xp.toLocaleString("id-ID")}</dd></div>
        <div><dt>Hari berturut-turut</dt><dd>{report.streak} hari</dd></div>
        <div><dt>Rekor beruntun</dt><dd>{report.longest} hari</dd></div>
      </dl>
      <section className="practice practice-secondary">
        <div><h2>Latihan kosakata</h2>
          <p>{report.words.due} kata siap diulang dan {report.words.new} kata baru</p>
        </div>
        <ButtonLink href="/vocabulary" variant="secondary">Buka kosakata</ButtonLink>
      </section>
      <div className="grid md:grid-cols-2 gap-10 mb-10">
        <section>
          <h2 className="mb-5">Kursus saya</h2>
          {!report.courses.length && <p>Mulai materi pertama untuk melihat progres kursusmu.</p>}
          {report.courses.map(course => <div key={course.slug} className="study-progress my-5">
            <div className="flex justify-between gap-3 mb-2">
              <Link href={`/courses/${course.slug}`}>{course.title}</Link>
              <span>{course.percent.toLocaleString("id-ID")}%</span>
            </div>
            <progress value={course.percent} max={100} aria-label={course.title} />
          </div>)}
          <ButtonLink href="/courses" variant="secondary">Lihat kursus</ButtonLink>
        </section>
        <section>
          <h2 className="mb-5">Aktivitas terakhir</h2>
          {!report.recent.length && <p>Belum ada aktivitas belajar.</p>}
          <ol className="divide-y divide-line">{report.recent.map(item => <li key={item.id} className="pb-2 pt-3 first:pt-0">
            <strong>{activities[item.activity_type]}{item.title && ` · ${item.title}`}</strong>
            <p className="text-sm"><time dateTime={item.created_at}>{timestamp.format(new Date(item.created_at))} WIB</time>
              {" · "}{duration(item.duration_seconds)} · +{item.xp_earned} XP</p>
          </li>)}</ol>
        </section>
      </div>
      {notice === "logout" && <p role="alert">Belum berhasil keluar. Coba lagi.</p>}
      <form action={logout}><button className="button secondary">Keluar</button></form>
    </main>
  </>;
}
