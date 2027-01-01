import { test } from "node:test";
import assert from "node:assert/strict";
import { getBadges } from "../src/lib/badges.ts";

const empty = { completed: 0, mastered: 0, bestScore: 0, longest: 0, placed: false };
const earned = values => getBadges({ ...empty, ...values }).filter(b => b.earned).map(b => b.name);

test("belum mencapai ambang lencana", () => {
  assert.deepEqual(earned(empty), []);
  assert.deepEqual(earned({ mastered: 9, bestScore: 99.99, longest: 2 }), []);
});

test("tepat di ambang masing-masing lencana", () => {
  assert.deepEqual(earned({ completed: 1 }), ["Langkah Pertama"]);
  assert.deepEqual(earned({ mastered: 10 }), ["Penyelam Kata"]);
  assert.deepEqual(earned({ bestScore: 100 }), ["Nilai Sempurna"]);
  assert.deepEqual(earned({ longest: 3 }), ["Konsisten 3 Hari"]);
  assert.deepEqual(earned({ longest: 6 }), ["Konsisten 3 Hari"]);
  assert.deepEqual(earned({ longest: 7 }), ["Konsisten 3 Hari", "Konsisten 7 Hari"]);
  assert.deepEqual(earned({ placed: true }), ["Penunjuk Arah"]);
});

test("enam lencana awal dapat diraih bersamaan setelah melewati ambang", () => {
  assert.equal(earned({ completed: 3, mastered: 11, bestScore: 100, longest: 12, placed: true }).length, 6);
});

test("lencana level mengikuti seluruh materi selesai secara independen", () => {
  assert.deepEqual(earned({ finishedLevels: ["A2"] }), ["Lulus A2"]);
  assert.deepEqual(earned({ finishedLevels: ["A1","A2"] }), ["Lulus A1", "Lulus A2"]);
  assert.deepEqual(earned({ completed: 11, finishedLevels: [] }), ["Langkah Pertama"]);
});

test("lencana B1 memerlukan kelulusan B1", () => {
  assert.deepEqual(earned({ finishedLevels: ["B1"] }), ["Lulus B1"]);
});
