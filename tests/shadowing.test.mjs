import { test } from "node:test";
import assert from "node:assert/strict";
import { matchSentence, normalizeWords } from "../src/lib/shadowing.ts";

test("abaikan kapitalisasi, spasi dan tanda baca, pertahankan kontraksi", () => {
  assert.deepEqual(normalizeWords(" Hi!  I’m Sam. "), ["hi", "i'm", "sam"]);
  assert.deepEqual(matchSentence("Hi, I'm Sam!", "HI… i’m sam"), { total: 3, matched: 3, missing: [] });
});

test("kata berulang hanya dihitung sebanyak yang terdengar", () => {
  assert.deepEqual(matchSentence("Bye, bye Sam!", "bye Tom bye bye"), { total: 3, matched: 2, missing: ["sam"] });
  assert.deepEqual(matchSentence("Bye, bye Sam!", "bye Sam"), { total: 3, matched: 2, missing: ["bye"] });
});

test("teks kosong tidak menghasilkan kecocokan", () => {
  assert.deepEqual(matchSentence("  ...", "hello"), { total: 0, matched: 0, missing: [] });
  assert.deepEqual(matchSentence("Thank you.", ""), { total: 2, matched: 0, missing: ["thank", "you"] });
});
