import { StudyHeader } from "@/components/features/StudyHeader";
import { Vocabulary } from "@/components/features/Vocabulary";
import { requireUser } from "@/lib/supabase/server";

export const metadata = { title: "Kosakata" };

export default async function VocabularyPage() {
  const { client, user } = await requireUser();
  const { data, error } = await client.rpc("vocabulary_list");
  if (error || !Array.isArray(data)) throw new Error("Kosakata belum dapat dimuat.");
  return <>
    <StudyHeader signedIn section="vocabulary" />
    <main id="konten" tabIndex={-1} className="study">
      <div className="page-heading">
        <h1>Kosakata</h1>
        <p>Ingat kembali arti kata dan cara menggunakannya dalam kalimat.</p>
      </div>
      <Vocabulary key={user.id} words={data} />
    </main>
  </>;
}
