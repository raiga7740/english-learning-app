import type { ActiveLevel } from "./levels";

export function nextCertificateLevel(code: ActiveLevel) {
  return ({ A1: "A2", A2: "B1", B1: null } as const)[code];
}

export type QuizResult = {
  quiz_id: string;
  is_passed: boolean | null;
  score_percent: number | null;
};

export function quizStats(results: QuizResult[]) {
  const passed = new Set<string>();
  const best = new Map<string, number>();
  for (const { quiz_id, is_passed, score_percent } of results) {
    if (is_passed) passed.add(quiz_id);
    if (score_percent !== null) {
      best.set(quiz_id, Math.max(best.get(quiz_id) ?? 0, score_percent));
    }
  }
  const average = best.size ? [...best.values()].reduce((sum, score) => sum + score, 0) / best.size : null;
  return { passed: passed.size, average };
}

const date = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" });
const number = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });

export function certificateSummary(input: {
  name: string | null;
  level: string;
  completedAt: string | null;
  lessons: number;
  passed: number;
  average: number | null;
  saved: number;
  mastered: number;
  xp: number;
}) {
  const name = input.name?.trim() || "Pelajar";
  const finished = input.completedAt ? date.format(new Date(input.completedAt)) + " WIB" : null;
  const levelStats = [
    ["Materi selesai", number.format(input.lessons)],
    ["Kuis lulus", number.format(input.passed)],
    ["Rata-rata skor terbaik", input.average === null ? "Belum ada nilai" : number.format(input.average) + "%"],
  ];
  const accountStats = [
    ["Kata tersimpan", number.format(input.saved)],
    ["Kata dikuasai", number.format(input.mastered)],
    ["Total XP", number.format(input.xp)],
  ];
  const text = [
    "Ringkasan Kelulusan Internal English Learning App",
    `${name} telah menyelesaikan seluruh materi ${input.level}.`,
    finished ? `Selesai pada ${finished}` : "Tanggal selesai belum tercatat",
    ...levelStats.map(row => row.join(": ")),
    "Total akun",
    ...accountStats.map(row => row.join(": ")),
  ].join("\n");
  return { name, finished, levelStats, accountStats, text };
}
