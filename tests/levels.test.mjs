import { test } from "node:test";
import assert from "node:assert/strict";
import { levels, activeLevels, currentLevel, levelLabel, levelProgress } from "../src/lib/levels.ts";

test("jenjang CEFR berurutan dan A1 hingga B1 aktif", () => {
  assert.deepEqual(levels.map(l => l.code), ["A1","A2","B1","B2","C1","C2"]);
  assert.deepEqual(levels.map(l => l.order), [1,2,3,4,5,6]);
  assert.deepEqual(activeLevels.map(l => l.code), ["A1","A2","B1"]);
  assert.ok(levels.slice(3).every(l => l.status === "coming_soon" && l.description));
  assert.equal(levelLabel("A2"), "A2 · Dasar");
});

test("progres dihitung per materi dan terpisah antarjenjang", () => {
  const [a1, a2] = levelProgress([
    { level: "A1", completed: 1, total: 1 },
    { level: "A1", completed: 1, total: 5 },
    { level: "A2", completed: 3, total: 3 },
    { level: "B1", completed: 0, total: 2 },
  ]);
  assert.equal(a1.count, 2);
  assert.equal(a1.percent, 33.33);
  assert.equal(a1.complete, false);
  assert.equal(a2.percent, 100);
  assert.equal(a2.complete, true);
});

test("jenjang atau kursus kosong tidak memberi lencana", () => {
  for (const level of levelProgress([{ level: "A1", completed: 0, total: 0 }])) {
    assert.equal(level.complete, false);
    assert.equal(level.percent, 0);
  }
});

test("profil naik ke A2 setelah A1 lengkap atau satu materi A2 selesai", () => {
  const level = (a1, a2) => currentLevel(levelProgress([
    { level: "A1", completed: a1, total: 12 },
    { level: "A2", completed: a2, total: 12 },
  ]));
  assert.equal(currentLevel(levelProgress([])), "A1");
  assert.equal(level(0, 0), "A1");
  assert.equal(level(11, 0), "A1");
  assert.equal(level(12, 0), "A2");
  assert.equal(level(0, 1), "A2");
  assert.equal(level(12, 12), "B1");
});

test("materi B1 menaikkan profil dan kelulusan tetap di B1", () => {
  for (const n of [1, 11, 12]) {
    const levels = levelProgress([{ level: "B1", completed: n, total: 12 }]);
    assert.equal(currentLevel(levels), "B1");
    assert.equal(levels[2].complete, n === 12);
  }
  assert.equal(levelLabel("B1"), "B1 · Menengah");
});
