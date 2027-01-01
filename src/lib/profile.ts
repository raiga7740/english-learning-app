const jakartaDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta" });

export function parseDisplayName(value: unknown) {
  if (typeof value !== "string" || /[\p{Cc}\p{Cs}\p{Bidi_Control}]/u.test(value)) return null;
  const name = value.trim();
  return name.length <= 100 && /[\p{L}\p{N}]/u.test(name) ? name : null;
}

export function historyPage(value: unknown) {
  return typeof value === "string" && /^[1-9]\d{0,7}$/.test(value) ? Number(value) : 1;
}

export function studyDates(now: Date) {
  // Once converted to a Jakarta calendar date, use UTC for date-only arithmetic.
  const today = new Date(jakartaDate.format(now));
  return Array.from({ length: 30 }, (_, index) => {
    const date = new Date(today);
    date.setUTCDate(today.getUTCDate() - 29 + index);
    return date.toISOString().slice(0, 10);
  });
}

const activityBatchSize = 500;

type Activity = { activity_date: string; duration_seconds: number };

export async function activityCalendar(
  dates: string[],
  readPage: (offset: number, end: number) => Promise<Activity[]>,
) {
  const totals = new Map<string, number>();
  let offset = 0;
  while (true) {
    const rows = await readPage(offset, offset + activityBatchSize - 1);
    for (const row of rows) {
      totals.set(row.activity_date, (totals.get(row.activity_date) ?? 0) + row.duration_seconds);
    }
    offset += rows.length;
    if (rows.length < activityBatchSize) break;
  }
  return dates.map(date => ({ date, active: totals.has(date), seconds: totals.get(date) ?? 0 }));
}

export const dailyGoals = [
  { minutes: 5, label: "Santai" },
  { minutes: 10, label: "Rutin" },
  { minutes: 15, label: "Fokus" },
  { minutes: 20, label: "Intensif" },
];

export function onboardingPath(destination: unknown) {
  switch (destination) {
    case "placement": return "/placement";
    case "start_a1": return "/courses/first-conversations/greetings";
    case "dashboard": return "/dashboard";
    default: return null;
  }
}

export function optionalName(value: unknown) {
  if (value === null || (typeof value === "string" && !value.trim())) return undefined;
  return parseDisplayName(value);
}
