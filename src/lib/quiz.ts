export type Option = { id: string; text: string };
export type PairMap = Record<string, string>;
export type QuizAnswer = string | string[] | PairMap;

export type QuizItem = {
  id: string;
  prompt: string;
  options: Option[];
} & (
  | { type?: "multiple_choice" }
  | { type: "word_bank" }
  | { type: "matching_pairs"; meanings: Option[] }
);

type ReviewItem = {
  question_id: string;
  prompt: string;
  correct: boolean;
  explanation: string | null;
} & (
  | { type?: "multiple_choice" | "word_bank"; selected: string; answer: string }
  | { type: "matching_pairs"; pairs: { word: string; selected: string; answer: string }[] }
);

export type QuizReview = { xp: number; threshold: number; items: ReviewItem[] };

export const validId = (value: unknown): value is string =>
  typeof value === "string" && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(value);

function publicOptions(options: Option[]) {
  return options.map(({ id, text }) => ({ id, text }));
}

export function playerItems(items: QuizItem[]): QuizItem[] {
  return items.map(item => {
    const base = { id: item.id, prompt: item.prompt, options: publicOptions(item.options) };
    if (item.type === "matching_pairs") {
      return { ...base, type: item.type, meanings: publicOptions(item.meanings) };
    }
    return item.type ? { ...base, type: item.type } : base;
  });
}

function plainObject(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== "object") return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function uniqueIds(values: unknown[]) {
  return values.length >= 2 && values.length <= 64 && new Set(values).size === values.length &&
    Array.from(values).every(validId);
}

function validAnswer(answer: unknown) {
  if (validId(answer)) return true;
  if (Array.isArray(answer)) return uniqueIds(answer);
  return plainObject(answer) && uniqueIds(Object.keys(answer)) && uniqueIds(Object.values(answer));
}

export function validSubmission(answers: unknown, duration: number) {
  return Number.isInteger(duration) && duration >= 0 && duration <= 86400 &&
    plainObject(answers) && Object.keys(answers).length > 0 &&
    Object.entries(answers).every(([id, answer]) => validId(id) && validAnswer(answer));
}
