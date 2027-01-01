import { test } from "node:test";
import assert from "node:assert/strict";
import { parseDisplayName, historyPage, studyDates, activityCalendar } from "../src/lib/profile.ts";

test("display name accepts Unicode and rejects invalid or invisible values", () => {
  assert.equal(parseDisplayName("  Nur A'ini  "), "Nur A'ini");
  assert.equal(parseDisplayName("李".repeat(100)), "李".repeat(100));
  for (const value of [" ", "a".repeat(101), "a\nb", "a\u202eb", "\u200b", null, {}, 42]) {
    assert.equal(parseDisplayName(value), null);
  }
});

test("history pagination accepts only bounded positive integers", () => {
  assert.equal(historyPage("12"), 12);
  for (const value of ["0", "-3", "2.5", "1e6", "123456789", ["3"], undefined]) {
    assert.equal(historyPage(value), 1);
  }
});

test("30 dates roll over at midnight in Jakarta and include leap day", () => {
  const dates = studyDates(new Date("2025-12-31T17:00:00Z"));
  assert.equal(new Set(dates).size, 30);
  assert.equal(dates[0], "2025-12-03");
  assert.equal(dates.at(-1), "2026-01-01");
  assert.equal(studyDates(new Date("2024-02-29T16:59:59Z")).at(-1), "2024-02-29");
});

test("calendar combines pages and distinguishes zero-second activity from inactivity", async () => {
  const dates = ["2026-01-01", "2026-01-02", "2026-01-03"];
  const item = { activity_date: dates[0], duration_seconds: 3 };
  const days = await activityCalendar(dates, async offset => offset === 0
    ? Array(500).fill(item)
    : [item, { activity_date: dates[1], duration_seconds: 0 }]);
  assert.deepEqual(days, [
    { date: dates[0], active: true, seconds: 1503 },
    { date: dates[1], active: true, seconds: 0 },
    { date: dates[2], active: false, seconds: 0 },
  ]);
});
