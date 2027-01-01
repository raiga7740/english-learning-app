import { test } from "node:test";
import assert from "node:assert/strict";
import { englishChoices, promptLanguage, recommendation, reviewQueue } from "../src/lib/practice.ts";

test("placement boundaries select the appropriate A1 lesson below 90", () => {
  for (const [score, expected] of [[0,0], [49.99,0], [50,1], [79.99,1], [80,2], [89.99,2]]) {
    assert.equal(recommendation(score).index, expected);
  }
});

test("review queue deduplicates question IDs and difficult or due word IDs", () => {
  const first = { question_id: "a", attempt_id: "1" };
  const result = reviewQueue({
    questions: [first, first, { question_id: "b", attempt_id: "2" }],
    words: [
      { id: "a", state: "scheduled", quality: 1 }, { id: "b", state: "scheduled", quality: 3 },
      { id: "a", state: "due", quality: 1 }, { id: "c", state: "due", quality: null },
      { id: "d", state: "scheduled", quality: 4 }, { id: "e", state: "new", quality: null },
    ],
  });
  assert.deepEqual(result.questions.map(row => row.question_id), ["a", "b"]);
  assert.deepEqual([...result.wordIds], ["a", "b", "c"]);
});

test("empty queue has neither questions nor words", () => {
  assert.deepEqual(reviewQueue({ questions: [], words: [] }), { questions: [], wordIds: new Set() });
});

test("placement recommends A2 at 90 while honoring historical course snapshots", () => {
  assert.equal(recommendation(89.99).course, "first-conversations");
  assert.equal(recommendation(90).course, "past-experiences");
  assert.equal(recommendation(100).index, 0);
  assert.equal(recommendation(100, "first-conversations").index, 2);
  assert.equal(recommendation(100, "past-experiences").course, "past-experiences");
});

test("bahasa pilihan dan kutipan percakapan ditentukan per soal", () => {
  const quiz = "a1000000-0000-4000-8000-000000000021";
  for (const n of [1, 2, 3, 4, 5]) {
    const id = "a1000000-0000-4000-8000-00000000003" + n;
    assert.equal(englishChoices(quiz, id), n !== 2);
    assert.equal(promptLanguage(id), [2, 3].includes(n) ? "mixed" : "id");
  }
  for (const n of [6, 8]) {
    const id = "ce000001-0000-4000-8000-00000000010" + n;
    assert.equal(englishChoices(quiz, id), false);
    assert.equal(promptLanguage(id), "mixed");
  }
});

test("soal tambahan placement berbahasa Inggris", () => {
  for (const n of ["07", "08", "09", "10"]) {
    assert.equal(promptLanguage("a2000000-0000-4000-8000-0000000000" + n), "en");
  }
  assert.equal(promptLanguage("ce000001-0000-4000-8000-000000000110"), "id");
});

test("pilihan kuis B1 berbahasa Inggris, petunjuk berbahasa Indonesia", () => {
  for (const unit of ["09", "10", "11", "12", "13"]) {
    const prefix = `ce0000${unit}-0000-4000-8000-000000000`;
    assert.equal(englishChoices(prefix + "002"), unit !== "13");
    assert.equal(englishChoices(prefix + "001"), false);
    assert.equal(promptLanguage(prefix + "101"), "id");
  }
});
