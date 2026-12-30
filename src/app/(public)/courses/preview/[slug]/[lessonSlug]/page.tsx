import { LessonReader } from "@/components/features/LessonReader";
import type { LessonParams } from "@/lib/courses";

export const metadata = {
  title: "Pratinjau materi",
  description: "Baca contoh percakapan dan pelajari kosakata bahasa Inggris secara gratis.",
};

export default async function LessonPage({ params }: { params: Promise<LessonParams> }) {
  return <LessonReader params={await params} preview={true} />;
}
