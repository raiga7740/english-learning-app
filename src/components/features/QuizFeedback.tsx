import { englishChoices } from "@/lib/practice";
import { QuizPrompt } from "./QuizPrompt";
import { Icon } from "@/components/ui/Icon";
import type { QuizReview } from "@/lib/quiz";

export function QuizFeedback({ items, quizId }: { items: QuizReview["items"]; quizId: string }) {
  return (
    <>
      <h2>Pembahasan</h2>
      <ol className="quiz-review-list">
        {items.map((item, i) => (
          <li key={item.question_id} className={`quiz-review ${item.correct ? "is-right" : "is-wrong"}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className={`stat-chip ${item.correct ? "chip-success" : "chip-danger"}`}>
                <Icon name={item.correct ? "check" : "close"} />
                {item.correct ? "Benar" : "Salah"}
              </span>
              <span className="text-sm font-bold text-muted">Soal {i + 1}</span>
            </div>
            <h3><QuizPrompt id={item.question_id} text={item.prompt} /></h3>
            {item.type === "matching_pairs" ? (
              <ul className="divide-y divide-line">
                {item.pairs.map(pair => (
                  <li key={pair.word} className="py-2">
                    <strong lang="en">{pair.word}</strong>
                    <p>Jawabanmu: {pair.selected}</p>
                    <p>Jawaban benar: {pair.answer}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <div lang={englishChoices(quizId, item.question_id) || item.type === "word_bank" ? "en" : undefined}>
                <p><strong lang="id">Jawabanmu:</strong> {item.selected}</p>
                <p><strong lang="id">Jawaban benar:</strong> {item.answer}</p>
              </div>
            )}
            <p className="text-sm">{item.explanation || "Pembahasan tambahan belum tersedia."}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
