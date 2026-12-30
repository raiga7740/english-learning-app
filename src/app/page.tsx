import Image from "next/image";
import Link from "next/link";
import { MiniPractice } from "@/components/features/MiniPractice";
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
  {
    icon: "chat",
    tone: "chip-primary",
    title: "Baca & dengar percakapan",
    text: "Lihat dan dengarkan cara ungkapan dipakai dalam situasi sehari-hari.",
  },
  {
    icon: "checkBox",
    tone: "chip-success",
    title: "Kuis cepat dengan penjelasan",
    text: "Jawab soal singkat dan langsung tahu kenapa jawabanmu benar atau salah.",
  },
  {
    icon: "cards",
    tone: "chip-streak",
    title: "Ulangi kosakata SM-2",
    text: "Kartu kata muncul kembali tepat sebelum kamu lupa artinya.",
  },
] as const;

export default function Home() {
  return (
    <>
      <StudyHeader homePreview={preview} />
      <main id="konten" tabIndex={-1}>
        <section className="shell hero" aria-labelledby="home-title">
          <div>
            <h1 id="home-title">Mulai berani ngobrol dalam bahasa Inggris.</h1>
            <p className="intro">
              Belajar menyapa, memperkenalkan diri, dan berpamitan lewat percakapan singkat, kuis interaktif, dan latihan kosakata harian.
            </p>
            <div className="start-links">
              <ButtonLink href={preview}><Icon name="play" /> Coba materi gratis</ButtonLink>
              <Link className="button secondary" href="#kurikulum">Lihat kurikulum <Icon name="down" /></Link>
            </div>
            <div className="hero-pills">
              <span className="stat-chip chip-primary"><Icon name="level" /> Tingkat A1 (Pemula)</span>
              <span className="stat-chip"><Icon name="clock" /> 5 menit per materi</span>
              <span className="stat-chip chip-success"><Icon name="check" /> Tanpa akun untuk mencoba</span>
            </div>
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

        <MiniPractice />

        <section className="curriculum" id="kurikulum" aria-labelledby="curriculum-title">
          <div className="shell curriculum-grid">
            <div>
              <h2 id="curriculum-title">Percakapan pertama</h2>
              <p>Tiga materi singkat untuk menghadapi situasi sehari-hari, dari membuka percakapan sampai berpamitan.</p>
              <div className="hero-pills">
                <span className="stat-chip"><Icon name="book" /> 3 materi</span>
                <span className="stat-chip chip-primary"><Icon name="level" /> Pemula (A1)</span>
              </div>
            </div>
            <ol className="lesson-list">
              {curriculum.map((item, index) => (
                <li key={item.href}>
                  <Link className={index === 0 ? "lesson-row featured-lesson" : "lesson-row"} href={item.href}>
                    <span className="lesson-index" aria-hidden="true">{index + 1}</span>
                    <span className="lesson-description">
                      <strong>{item.title}</strong>
                      <small>{item.text}</small>
                    </span>
                    {index === 0 && <span className="lesson-label">5 menit gratis</span>}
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
            {benefits.map(({ icon, tone, title, text }) => (
              <li key={icon}>
                <span className={`benefit-icon ${tone}`} aria-hidden="true">
                  <Icon name={icon} />
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="account-cta">
            <div>
              <h3>Simpan progres belajarmu</h3>
              <p>Lacak XP, target harian, dan jadwal ulang kosakata pribadimu.</p>
            </div>
            <div className="start-links">
              <ButtonLink href="/register">Buat akun gratis</ButtonLink>
              <ButtonLink href="/login" variant="secondary">Masuk</ButtonLink>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
