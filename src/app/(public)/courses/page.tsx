import Link from "next/link";
import { LevelBar } from "@/components/features/LevelProgress";
import { StudyHeader } from "@/components/features/StudyHeader";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Icon } from "@/components/ui/Icon";
import { getCurriculum } from "@/lib/courses";
import { activeLevels, levels, levelLabel } from "@/lib/levels";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Katalog kursus",
  description: "Pilih kursus bahasa Inggris sesuai tingkat kemampuanmu dan coba materi gratis.",
};

const filters = ["Semua", ...activeLevels.map(level => level.code), "B2–C2"];
type Props = { searchParams: Promise<{ level?: string | string[] }> };

export default async function CatalogPage({ searchParams }: Props) {
  const client = await createClient();
  const [{ data: auth }, { level }] = await Promise.all([client.auth.getClaims(), searchParams]);
  const signedIn = Boolean(auth?.claims.sub);
  const selected = level === "roadmap" ? "B2–C2" : filters.find(filter => filter === level) ?? "Semua";
  const { courses, summaries } = await getCurriculum(client, signedIn);

  return (
    <>
      <StudyHeader signedIn={signedIn} section="courses" />
      <main className="study catalog tabular-nums" id="konten" tabIndex={-1}>
        <div className="page-heading flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1>Katalog kursus</h1>
            <p>Pilih jenjangmu atau coba materi pertama setiap kursus secara gratis.</p>
          </div>
          {signedIn && <ButtonLink href="/placement" variant="secondary">
            <Icon name="level" /> Tes penempatan
          </ButtonLink>}
        </div>
        <nav className="level-filters" aria-label="Filter jenjang">
          {filters.map(filter => (
            <Link key={filter} href={filter === "Semua" ? "/courses" : `/courses?level=${filter === "B2–C2" ? "roadmap" : filter}`}
              className="text-link" aria-current={filter === selected ? "page" : undefined}>{filter}</Link>
          ))}
        </nav>
        {summaries.filter(item => selected === "Semua" || selected === item.code).map(item => (
          <section className="mt-8" key={item.code}>
            <div className="level-overview">
              <div>
                <h2>{levelLabel(item.code)}</h2>
                <p>{item.description}</p>
                <strong className="text-sm">{item.count} kursus · {item.total} materi</strong>
              </div>
              {signedIn && item.total > 0 && <LevelBar level={item} />}
            </div>
            {!item.count && <p>Belum ada kursus yang terbit di jenjang ini.</p>}
            <ol className="catalog-list">
              {courses.filter(course => course.level === item.code).map((course, i) => (
                <li className="course-row" key={course.slug}>
                  <span className={`lesson-index ${course.total && course.completed === course.total ? "is-done" : ""}`}>
                    {course.total && course.completed === course.total ? <Icon name="check" /> : i + 1}
                  </span>
                  <div className="course-copy">
                    <h3 className="text-xl">{course.title}</h3>
                    <p>{course.description}</p>
                    <span className="text-sm font-semibold text-muted">
                      {signedIn ? `${course.completed} dari ${course.total} materi selesai` : `${course.total} materi`}
                    </span>
                  </div>
                  <div className="course-actions">
                    <ButtonLink href={`/courses/${course.slug}`} variant={signedIn || !course.preview ? "primary" : "secondary"}>
                      {signedIn ? (course.completed && course.completed < course.total ? "Lanjutkan kursus" : "Buka kursus") : "Masuk untuk belajar"}
                    </ButtonLink>
                    {course.preview && (
                      <Link className="text-link" href={`/courses/preview/${course.slug}/${course.preview.slug}`}>
                        <Icon name="play" /> Coba materi gratis<span className="sr-only"> {course.preview.title}</span>
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ))}
        {(selected === "Semua" || selected === "B2–C2") && (
          <section className="mt-8">
            <h2>Peta jenjang B2–C2</h2>
            <p>Segera hadir</p>
            <ol className="mt-4 grid gap-x-8 sm:grid-cols-2">
              {levels.filter(item => item.status === "coming_soon").map(item => (
                <li className="border-t border-line py-4" key={item.code}>
                  <h3 className="text-lg">{levelLabel(item.code)}</h3>
                  <p>{item.description}</p>
                </li>
              ))}
            </ol>
          </section>
        )}
      </main>
    </>
  );
}
