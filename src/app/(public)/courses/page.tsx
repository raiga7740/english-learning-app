import { StudyHeader } from "@/components/features/StudyHeader";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Icon } from "@/components/ui/Icon";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Katalog kursus",
  description: "Pilih kursus bahasa Inggris sesuai tingkat kemampuanmu dan coba materi gratis.",
};

export default async function CatalogPage() {
  const client = await createClient();
  const [{ data: auth }, courses] = await Promise.all([
    client.auth.getClaims(),
    client.from("courses")
      .select("slug,title,description,level,lessons(slug,title,duration_minutes)")
      .eq("is_published", true).eq("lessons.is_published", true)
      .eq("lessons.is_free_preview", true)
      .order("sort_order").order("slug")
      .order("sort_order", { referencedTable: "lessons" }),
  ]);
  if (courses.error) throw new Error("Katalog tidak dapat dimuat.");
  const signedIn = Boolean(auth?.claims.sub);

  return (
    <>
      <StudyHeader signedIn={signedIn} section="courses" />
      <main className="study catalog" id="konten" tabIndex={-1}>
        <div className="page-heading">
          <h1>Katalog kursus</h1>
          <p>Pilih kursus sesuai kemampuanmu. Coba materi gratis sebelum mulai belajar.</p>
        </div>
        {!courses.data.length && <p className="empty-state">Belum ada kursus yang terbit. Silakan kembali nanti.</p>}
        <div className="catalog-list">
          {courses.data.map(course => (
            <article className="course-row" key={course.slug}>
              <div className="level-mark">{course.level}</div>
              <div className="course-copy">
                <p className="course-level">{course.level === "A1" ? "Pemula (A1)" : `Tingkat ${course.level}`}</p>
                <h2>{course.title}</h2>
                <p>{course.description}</p>
              </div>
              <div className="course-actions">
                {course.lessons.map(item => (
                  <div className="preview-action" key={item.slug}>
                    <ButtonLink href={`/courses/preview/${course.slug}/${item.slug}`}>
                      <Icon name="play" /> Coba materi gratis
                    </ButtonLink>
                    <p>{item.title} · {item.duration_minutes} menit</p>
                  </div>
                ))}
                <ButtonLink href={`/courses/${course.slug}`} variant={course.lessons.length ? "secondary" : "primary"}>
                  {signedIn ? "Buka kursus" : "Masuk untuk belajar"}
                </ButtonLink>
              </div>
            </article>
          ))}
        </div>
      </main>
    </>
  );
}
