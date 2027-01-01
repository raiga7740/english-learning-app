import { test } from "node:test";
import assert from "node:assert/strict";
import { playerItems, validSubmission } from "../src/lib/quiz.ts";

test("player projection strips keys and feedback, including nested fields", () => {
  const safe = playerItems([{
    id: "q", prompt: "Question", explanation: "private", answer: "a",
    options: [{ id: "a", text: "Option", is_correct: true, points: 5 }],
  }]);
  assert.deepEqual(safe, [{ id: "q", prompt: "Question", options: [{ id: "a", text: "Option" }] }]);
});

test("submission accepts UUID pairs and bounded whole seconds only", () => {
  const answers = { [crypto.randomUUID()]: crypto.randomUUID() };
  assert.equal(validSubmission(answers, 10), true);
  for (const duration of [-1, 1.5, 86401, NaN]) assert.equal(validSubmission(answers, duration), false);
  for (const value of [null, {}, [], { score: 100 }, { ...answers, xp: 999 }]) {
    assert.equal(validSubmission(value, 10), false);
  }
});

test("mixed quiz accepts legacy options, ordered tokens and one-to-one pairs", () => {
  const [choice, sentence, pairs, a, b, x, y] = Array.from({ length: 7 }, () => crypto.randomUUID());
  const answers = { [choice]: crypto.randomUUID(), [sentence]: [b, a], [pairs]: { [a]: x, [b]: y } };
  assert.ok(validSubmission(answers, 0));
  for (const invalid of [
    "", null, [], [a], [a, a], [a, "text"], [a, null], [a, [b]], [a, , b],
    Array.from({ length: 65 }, () => crypto.randomUUID()),
    {}, { [a]: x }, { [a]: x, [b]: x }, { [a]: x, bad: y },
    { [a]: x, [b]: 1 }, { [a]: x, [b]: [y] }, new Map([[a, x], [b, y]]),
  ]) {
    assert.equal(validSubmission({ ...answers, [pairs]: invalid }, 12), false);
  }
});

test("interactive projection keeps independently ordered lists without private fields", () => {
  const options = [{ id: "a", text: "hello", meaning_id: "x", sort_order: 1 }];
  const meanings = [{ id: "x", text: "halo", word_id: "a" }];
  const base = { id: "q", prompt: "Test", options, solution: ["a"], explanation: "hidden" };
  const clean = { id: "q", prompt: "Test", options: [{ id: "a", text: "hello" }] };
  assert.deepEqual(playerItems([
    { ...base, type: "word_bank" }, { ...base, type: "matching_pairs", meanings },
    { ...base, type: "multiple_choice" },
  ]), [
    { ...clean, type: "word_bank" },
    { ...clean, type: "matching_pairs", meanings: [{ id: "x", text: "halo" }] },
    { ...clean, type: "multiple_choice" },
  ]);
});
