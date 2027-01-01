import { promptLanguage } from "@/lib/practice";

export function QuizPrompt({ id, text }: { id: string; text: string }) {
  const language = promptLanguage(id);
  if (language !== "mixed") return <span lang={language}>{text}</span>;
  return text.split(/(“[^”]+”)/).map((part, index) =>
    index % 2 ? <span key={index} lang="en">{part}</span> : part
  );
}
