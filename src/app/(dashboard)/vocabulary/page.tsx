import { reviewQueue } from "@/lib/practice";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { StudyHeader } from "@/components/features/StudyHeader";
import { Vocabulary } from "@/components/features/Vocabulary";
import { requireUser } from "@/lib/supabase/server";

export const metadata = { title: "Kosakata" };

export default async function VocabularyPage({ searchParams }: { searchParams: Promise<{ ulang?: string }> }) {
  const { client, user } = await requireUser();
  const focused = (await searchParams).ulang === "1";
  const [{ data, error }, queue] = await Promise.all([
    client.rpc("vocabulary_list"), focused ? client.rpc("review_queue") : null,
  ]);
  if (queue?.error) throw new Error("Latihan belum bisa dimuat.");
  const ids = queue ? reviewQueue(queue.data).wordIds : null;
  if (error || !Array.isArray(data)) throw new Error("Kosakata belum dapat dimuat.");
  return <>
    <StudyHeader signedIn section="vocabulary" />
    <main id="konten" tabIndex={-1} className="study tabular-nums">
      <div className="page-heading">
        <h1>{focused ? "Ulangi kosakata" : "Kosakata"}</h1>
        <p>{focused ? "Latih kata sulit dan kata yang sudah waktunya diulang." :
          "Ingat kembali arti kata dan cara menggunakannya dalam kalimat."}</p>
      </div>
      <Vocabulary key={user.id + String(focused)} focused={focused}
        words={ids ? data.filter(word => ids.has(word.id)) : data} />
      {focused && <div className="mt-5"><ButtonLink variant="secondary" href="/review">Kembali ke ulasan</ButtonLink></div>}
    </main>
  </>;
}
