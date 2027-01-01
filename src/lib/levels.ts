export const levels = [
  { code: "A1", name: "Pemula", order: 1, status: "active", description: "Sapa teman, pesan makanan, dan tanyakan arah dalam percakapan sederhana." },
  { code: "A2", name: "Dasar", order: 2, status: "active", description: "Ceritakan pengalaman, buat janji, dan tulis pesan singkat untuk rekan kerja." },
  { code: "B1", name: "Menengah", order: 3, status: "active", description: "Jelaskan pendapat dan hadapi situasi umum saat bepergian." },
  { code: "B2", name: "Menengah Atas", order: 4, status: "coming_soon", description: "Diskusikan topik kompleks dan jelaskan kelebihan serta kekurangan suatu pilihan." },
  { code: "C1", name: "Mahir", order: 5, status: "coming_soon", description: "Sampaikan gagasan rumit dengan lancar dalam situasi akademis dan profesional." },
  { code: "C2", name: "Fasih", order: 6, status: "coming_soon", description: "Padukan berbagai sumber dan ungkapkan nuansa makna secara tepat." },
] as const;

export const activeLevels = levels.filter(level => level.status === "active");
export type ActiveLevel = typeof activeLevels[number]["code"];

export function levelLabel(code: string) {
  const level = levels.find(item => item.code === code);
  return level ? `${code} · ${level.name}` : code;
}

export type CourseProgress = {
  level: string;
  total: number;
  completed: number;
};

export function levelProgress(courses: CourseProgress[]) {
  return activeLevels.map(level => {
    const group = courses.filter(course => course.level === level.code);
    const total = group.reduce((sum, course) => sum + course.total, 0);
    const completed = group.reduce((sum, course) => sum + course.completed, 0);
    const complete = group.length > 0 && group.every(course => course.total > 0 && course.completed === course.total);
    return { ...level, total, completed, complete, count: group.length,
      percent: total ? Math.round(10000 * completed / total) / 100 : 0 };
  });
}

export type LevelSummary = ReturnType<typeof levelProgress>[number];

export function currentLevel(summaries: LevelSummary[]): ActiveLevel {
  if (summaries.some(level =>
    (level.code === "A2" && level.complete) || (level.code === "B1" && level.completed > 0)
  )) return "B1";
  const reachedA2 = summaries.some(level =>
    (level.code === "A1" && level.complete) || (level.code === "A2" && level.completed > 0)
  );
  return reachedA2 ? "A2" : "A1";
}

export function certificateLevel(value: unknown) {
  if (typeof value !== "string") return null;
  return activeLevels.find(level => level.code === value.toUpperCase())?.code ?? null;
}
