import { test } from "node:test";
import assert from "node:assert/strict";
import { lessonMatcher } from "../src/lib/lesson-words.ts";

const match = lessonMatcher(["hello", "he", "good morning", "good", "C++", "can't", "can", "t"]
  .map(word => ({ id: word, word })));

test("preserves case, punctuation, whitespace and repeated words", () => {
  const input = "‘Hello,’ HELLO!\nhe: hello?";
  const parts = match(input);
  assert.equal(parts.map(p => p.text).join(""), input);
  assert.deepEqual(parts.map(p => p.id).filter(Boolean), ["hello", "hello", "he", "hello"]);
});
test("rejects fragments inside words, identifiers, Unicode and contractions", () => {
  const input = "shell hello2 _hello éhello helloé he’s can’t";
  assert.deepEqual(match(input), [{ text: input }]);
});
test("prefers the longest phrase and treats metacharacters literally", () => {
  assert.deepEqual(match("Good morning. C++ can't").map(p => p.id).filter(Boolean),
    ["good morning", "C++", "can't"]);
  assert.deepEqual(lessonMatcher([])("hello"), [{ text: "hello" }]);
});
