import { PhraseSample } from "@/components/features/PhraseSample";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Icon } from "@/components/ui/Icon";

const benefits = [
  { icon: "book", title: "Baca dan dengarkan", text: "Ikuti percakapan sambil membaca transkripnya." },
  { icon: "check", title: "Uji pemahaman", text: "Cari tahu alasan di balik setiap jawaban lewat pembahasan kuis." },
  { icon: "cards", title: "Ingat lebih lama", text: "Ulangi kata yang masih sulit saat waktunya berlatih lagi." },
] as const;

export default function Home() {
  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand" lang="en"><Icon name="book" />English Learning App</div>
        <ButtonLink href="/login" variant="secondary">Masuk</ButtonLink>
      </header>
      <main>
        <div className="hero">
          <div>
            <h1>Belajar bahasa Inggris dari dasar</h1>
            <p className="intro">Mulai dari sapaan sederhana. Pelajari cara memperkenalkan diri dan mengobrol dalam situasi sehari-hari.</p>
            <div className="start-links">
              <ButtonLink href="/register">Mulai belajar <Icon name="arrow" /></ButtonLink>
              <ButtonLink href="/courses" variant="secondary">Lihat kursus</ButtonLink>
            </div>
          </div>
          <PhraseSample />
        </div>
        <ul className="benefits" aria-label="Manfaat belajar">
          {benefits.map(({ icon, title, text }) => (
            <li key={icon}>
              <Icon name={icon} />
              <div><h2>{title}</h2><p>{text}</p></div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
