import Link from "next/link";
import { StudyHeader } from "@/components/features/StudyHeader";
import { ButtonLink } from "@/components/ui/ButtonLink";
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
      <StudyHeader signedIn={signedIn} />
      <main className="study">
        <h1>Katalog kursus</h1>
        <p>Pilih kursus sesuai kemampuanmu. Coba materi gratis sebelum mulai belajar.</p>
        {!courses.data.length && <p>Belum ada kursus yang terbit. Silakan kembali nanti.</p>}
        {courses.data.map((course) => (
          <article className="course-row" key={course.slug}>
            <div className="level-mark">{course.level}</div>
            <div>
              <h2>{course.title}</h2>
              <p>{course.description}</p>
              {course.lessons.map((item) => (
                <Link className="text-link" key={item.slug}
                  href={`/courses/preview/${course.slug}/${item.slug}`}>
                  Pratinjau gratis · {item.title} ({item.duration_minutes} menit)
                </Link>
              ))}
            </div>
            <ButtonLink href={`/courses/${course.slug}`}>
              {signedIn ? "Buka kursus" : "Masuk untuk belajar"}
            </ButtonLink>
          </article>
        ))}
      </main>
    </>
  );
}
