import type { ActiveLevel } from "./levels";

type Progress = {
  completed: number;
  mastered: number;
  bestScore: number;
  longest: number;
  placed: boolean;
  finishedLevels?: ActiveLevel[];
};

export function getBadges({ completed, mastered, bestScore, longest, placed, finishedLevels = [] }: Progress) {
  return [
    { name: "Langkah Pertama", icon: "book", goal: "Selesaikan satu materi", earned: completed >= 1 },
    { name: "Penyelam Kata", icon: "cards", goal: "Kuasai 10 kata", earned: mastered >= 10 },
    { name: "Nilai Sempurna", icon: "checkBox", goal: "Raih 100% di satu kuis", earned: bestScore >= 100 },
    { name: "Konsisten 3 Hari", icon: "flame", goal: "Belajar 3 hari beruntun", earned: longest >= 3 },
    { name: "Konsisten 7 Hari", icon: "bolt", goal: "Belajar 7 hari beruntun", earned: longest >= 7 },
    { name: "Penunjuk Arah", icon: "level", goal: "Selesaikan tes penempatan", earned: placed },
    { name: "Lulus A1", icon: "check", goal: "Selesaikan semua materi A1", earned: finishedLevels.includes("A1") },
    { name: "Lulus A2", icon: "check", goal: "Selesaikan semua materi A2", earned: finishedLevels.includes("A2") },
    { name: "Lulus B1", icon: "check", goal: "Selesaikan semua materi B1", earned: finishedLevels.includes("B1") },
  ] as const;
}
