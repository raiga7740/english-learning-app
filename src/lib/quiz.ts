export type QuizItem = {
  id: string;
  prompt: string;
  options: { id: string; text: string }[];
};

export type QuizReview = {
  xp: number;
  threshold: number;
  items: {
    question_id: string;
    prompt: string;
    selected: string;
    answer: string;
    correct: boolean;
    explanation: string | null;
  }[];
};

export const validId = (value: unknown): value is string =>
  typeof value === "string" && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(value);

// Keep a second, explicit boundary between the database and the client component.
export function playerItems(items: QuizItem[]): QuizItem[] {
  return items.map(({ id, prompt, options }) => ({
    id, prompt, options: options.map(({ id, text }) => ({ id, text })),
  }));
}

export function validSubmission(answers: Record<string, string>, duration: number) {
  return Number.isInteger(duration) && duration >= 0 && duration <= 86400 &&
    answers !== null && typeof answers === "object" && !Array.isArray(answers) &&
    Object.keys(answers).length > 0 &&
    Object.entries(answers).every(([id, option]) => validId(id) && validId(option));
}
