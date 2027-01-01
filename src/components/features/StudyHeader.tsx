import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { ButtonLink } from "@/components/ui/ButtonLink";

type Section = "dashboard" | "courses" | "vocabulary" | "profile";

const studyLinks: { section: Section; href: string; label: string }[] = [
  { section: "dashboard", href: "/dashboard", label: "Dasbor" },
  { section: "courses", href: "/courses", label: "Kursus" },
  { section: "vocabulary", href: "/vocabulary", label: "Kosakata" },
  { section: "profile", href: "/profile", label: "Profil" },
];

export function StudyHeader({
  signedIn = false,
  section,
  homePreview,
  accountPage = false,
}: {
  signedIn?: boolean;
  section?: Section;
  homePreview?: string;
  accountPage?: boolean;
}) {
  return (
    <header className="site-header">
      <div className="shell topbar">
        <Link className="brand" prefetch={accountPage ? false : null} lang="en" href="/" aria-label="English Learning App">
          <span className="brand-mark"><Icon name="book" /></span>
          <span className="brand-name">English Learning App</span>
        </Link>
        {homePreview ? (
          <nav className="public-nav" aria-label="Navigasi utama">
            <Link href="#latihan-cepat">Latihan cepat</Link>
            <Link href="#kurikulum">Kurikulum</Link>
            <Link href="#cara-belajar">Cara belajar</Link>
          </nav>
        ) : signedIn && (
          <nav className="study-nav" aria-label="Navigasi belajar">
            {studyLinks.map(link => (
              <Link key={link.section} href={link.href} aria-current={section === link.section ? "true" : undefined}>
                {link.label}
              </Link>
            ))}
          </nav>
        )}
        {homePreview ? (
          <div className="header-actions">
            <Link className="button text-action" href="/login">Masuk</Link>
            <ButtonLink href={homePreview}>Coba gratis <Icon name="arrow" /></ButtonLink>
          </div>
        ) : !signedIn && !accountPage && (
          <ButtonLink href="/login" variant="secondary">Masuk</ButtonLink>
        )}
      </div>
    </header>
  );
}
