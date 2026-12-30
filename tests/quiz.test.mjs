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
