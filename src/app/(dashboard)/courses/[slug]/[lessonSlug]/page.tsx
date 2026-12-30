import { LessonReader } from "@/components/features/LessonReader";
import type { LessonParams } from "@/lib/courses";

export const metadata = { title: "Materi kursus" };

export default async function LessonPage({ params }: { params: Promise<LessonParams> }) {
  return <LessonReader params={await params} preview={false} />;
}
