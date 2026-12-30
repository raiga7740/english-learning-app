import Image from "next/image";
import Link from "next/link";
import { PhraseSample } from "@/components/features/PhraseSample";
import { StudyHeader } from "@/components/features/StudyHeader";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Icon } from "@/components/ui/Icon";

const preview = "/courses/preview/first-conversations/greetings";
const course = "/courses/first-conversations";
const curriculum = [
  { href: preview, title: "Menyapa teman", text: "Mulai percakapan dengan sapaan sederhana." },
  { href: `${course}/introductions`, title: "Memperkenalkan diri", text: "Ucapkan nama dan ceritakan asalmu." },
  { href: `${course}/goodbyes`, title: "Berpamitan", text: "Akhiri percakapan dengan ungkapan yang sesuai." },
];

const benefits = [
  { icon: "chat", title: "Baca percakapan", text: "Lihat cara ungkapan dipakai dalam situasi sehari-hari." },
  { icon: "check", title: "Uji pemahaman", text: "Jawab soal singkat dan baca penjelasannya." },
  { icon: "cards", title: "Ulangi kosakata", text: "Latih kembali kata yang masih sulit kamu ingat." },
] as const;

export default function Home() {
  return (
    <>
      <StudyHeader homePreview={preview} />
      <main id="konten" tabIndex={-1}>
        <section className="shell hero" aria-labelledby="home-title">
          <div>
            <p className="hero-level"><Icon name="level" /> Kursus bahasa Inggris <span>A1 · Pemula</span></p>
            <h1 id="home-title">Mulai berani <span>ngobrol</span> dalam bahasa Inggris.</h1>
            <p className="intro">Belajar menyapa, memperkenalkan diri, dan berpamitan lewat percakapan yang bisa kamu pakai sehari-hari.</p>
            <div className="start-links">
              <ButtonLink href={preview}><Icon name="play" /> Coba materi gratis</ButtonLink>
              <Link className="button text-action" href="#kurikulum">Lihat kurikulum <Icon name="down" /></Link>
            </div>
            <p className="hero-note"><Icon name="clock" /> Materi pertama 5 menit · Tanpa akun</p>
          </div>
          <figure className="hero-visual">
            <Image
              src="/images/course-conversation.webp"
              alt="Dua pelajar berlatih percakapan di meja belajar"
              width={1440}
              height={1080}
              sizes="(max-width: 690px) 100vw, (max-width: 1340px) 50vw, 602px"
              preload
            />
            <PhraseSample />
          </figure>
        </section>

        <section className="curriculum" id="kurikulum" aria-labelledby="curriculum-title">
          <div className="shell curriculum-grid">
            <div>
              <h2 id="curriculum-title">Percakapan pertama</h2>
              <p>Tiga materi singkat untuk menghadapi situasi sehari-hari, dari membuka percakapan sampai berpamitan.</p>
              <p className="course-meta"><Icon name="book" /> 3 materi <span aria-hidden="true">·</span> <Icon name="level" /> Pemula (A1)</p>
            </div>
            <ol className="lesson-list">
              {curriculum.map((item, index) => (
                <li key={item.href}>
                  <Link className={index === 0 ? "lesson-row featured-lesson" : "lesson-row"} href={item.href}>
                    <span className="lesson-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                    <span className="lesson-description"><strong>{item.title}</strong><small>{item.text}</small></span>
                    {index === 0 && <span className="lesson-label">5 menit · Gratis</span>}
                    <Icon name="arrow" />
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="shell study-method" id="cara-belajar" aria-labelledby="method-title">
          <h2 id="method-title">Cara belajarnya</h2>
          <ul className="benefits">
            {benefits.map(({ icon, title, text }) => (
              <li key={icon}>
                <Icon name={icon} />
                <div><h3>{title}</h3><p>{text}</p></div>
              </li>
            ))}
          </ul>
          <div className="account-cta">
            <p>Buat akun untuk menyimpan progres belajarmu.</p>
            <div className="start-links">
              <ButtonLink href="/register">Buat akun</ButtonLink>
              <ButtonLink href="/login" variant="secondary">Masuk</ButtonLink>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
