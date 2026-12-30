export type Word = {
  id: string;
  word: string;
  phonetic: string | null;
  part_of_speech: string;
  meaning_id: string;
  example_en: string | null;
  example_id: string | null;
  level: string;
  audio_url: string | null;
  state: "due" | "new" | "scheduled";
  revision: number;
  next_review_at: string | null;
};

export const ratings = [
  { quality: 1, label: "Lagi" },
  { quality: 3, label: "Sulit" },
  { quality: 4, label: "Baik" },
  { quality: 5, label: "Mudah" },
];

export function validReview(revision: number, quality: number, seconds: number) {
  return Number.isSafeInteger(revision) && revision >= 0 && revision <= 2147483647 &&
    ratings.some(rating => rating.quality === quality) &&
    Number.isInteger(seconds) && seconds >= 0 && seconds <= 300;
}

export function parseGoal(value: unknown) {
  if (typeof value !== "string" || !/^\d{1,4}$/.test(value)) return null;
  const minutes = Number(value);
  return minutes >= 1 && minutes <= 1440 ? minutes : null;
}

export function duration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest ? `${minutes ? minutes + " menit " : ""}${rest} detik` : `${minutes} menit`;
}
