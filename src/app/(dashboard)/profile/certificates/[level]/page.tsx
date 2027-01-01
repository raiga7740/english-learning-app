import Link from "next/link";
import { notFound } from "next/navigation";
import { CertificateActions } from "@/components/features/CertificateActions";
import { LevelBar } from "@/components/features/LevelProgress";
import { StudyHeader } from "@/components/features/StudyHeader";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Icon } from "@/components/ui/Icon";
import { nextCertificateLevel } from "@/lib/certificate";
import { getCertificate } from "@/lib/certificate-data";
import { certificateLevel, levelLabel } from "@/lib/levels";

export const metadata = { title: "Ringkasan jenjang" };

function Statistics({ title, rows }: { title: string; rows: string[][] }) {
  return (
    <section className="certificate-stats">
      <h2>{title}</h2>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default async function CertificatePage({ params }: { params: Promise<{ level: string }> }) {
  const code = certificateLevel((await params).level);
  if (!code) notFound();
  const { level, summary } = await getCertificate(code);
  const next = nextCertificateLevel(code);
  const remaining = level.total - level.completed;

  return (
    <>
      <StudyHeader signedIn section="profile" />
      <main id="konten" tabIndex={-1} className="study reader tabular-nums">
        <Link className="text-link back-link" href="/profile"><Icon name="previous" /> Kembali ke Profil</Link>
        {summary ? (
          <>
            <article className="certificate">
              <h1>Ringkasan kelulusan</h1>
              <div className="certificate-name" dir="auto">{summary.name}</div>
              <p>telah menyelesaikan seluruh materi jenjang</p>
              <strong className="inline-flex items-center gap-2 text-xl text-success-hover">
                <Icon name="check" /> {levelLabel(code)}
              </strong>
              <p className="text-sm">{summary.finished ? `Selesai pada ${summary.finished}` : "Tanggal selesai belum tercatat"}</p>
              <Statistics title={`Hasil belajar ${code}`} rows={summary.levelStats} />
              <Statistics title="Total akun" rows={summary.accountStats} />
              <p className="certificate-note">
                Ringkasan Kelulusan Internal <span lang="en">English Learning App</span>
              </p>
            </article>
            <CertificateActions text={summary.text} />
            <div className="mt-4 text-center">
              {next ? (
                <Link href={`/courses?level=${next}`} className="text-link">Lanjut ke {levelLabel(next)} <Icon name="arrow" /></Link>
              ) : (
                <Link href="/courses?level=roadmap" className="text-link">
                  <span>Lihat <span lang="en">Roadmap</span> B2–C2</span> <Icon name="arrow" />
                </Link>
              )}
            </div>
          </>
        ) : (
          <section className="progress-panel">
            <h1>Progres {levelLabel(code)}</h1>
            <p>{remaining ? `Tinggal ${remaining} materi lagi untuk menyelesaikan ${code}. Setelah itu, kamu bisa mencetak ringkasan kelulusanmu.`
              : "Masih ada kursus yang menunggu materi terbit. Cek kembali katalog nanti."}</p>
            <div className="my-5"><LevelBar level={level} /></div>
            <ButtonLink href={`/courses?level=${code}`}>Lanjutkan belajar {code} <Icon name="arrow" /></ButtonLink>
          </section>
        )}
      </main>
    </>
  );
}
