import { test } from "node:test";
import assert from "node:assert/strict";
import { recommendation, reviewQueue } from "../src/lib/practice.ts";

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
