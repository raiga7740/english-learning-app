import { test } from "node:test";
import assert from "node:assert/strict";
import { validReview, ratings, duration, parseGoal } from "../src/lib/vocabulary.ts";

test("only four SM-2 grades and bounded integer times and revisions", () => {
  assert.deepEqual(ratings.map(({ quality }) => quality), [1, 3, 4, 5]);
  for (const grade of [1, 3, 4, 5]) {
    assert.ok(validReview(0, grade, 0));
    assert.ok(validReview(9, grade, 300));
  }
  for (const args of [[0, 2, 0], [1, "4", 10], [-1, 5, 2], [1.5, 3, 0],
    [1, 4, -1], [1, 4, 0.5], [1, 4, 301], [1, 4, NaN]]) {
    assert.equal(validReview(...args), false);
  }
});

test("daily goal follows the profiles integer constraint", () => {
  assert.equal(parseGoal("1"), 1);
  assert.equal(parseGoal("1440"), 1440);
  for (const value of ["", null, "0", "1441", "1.5", "1e2", "-1", {}]) {
    assert.equal(parseGoal(value), null);
  }
});

test("progress never rounds up to a goal", () => {
  assert.equal(duration(0), "0 menit");
  assert.equal(duration(59), "59 detik");
  assert.equal(duration(899), "14 menit 59 detik");
  assert.equal(duration(900), "15 menit");
});
