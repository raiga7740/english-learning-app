import { test } from "node:test";
import assert from "node:assert/strict";
import { audioSource } from "../src/lib/audio.ts";

test("skip empty, unsafe or malformed audio URLs", () => {
  for (const value of [null, "", "  ", "file.mp3", "javascript:alert(1)", "data:text/html,abc"]) {
    assert.equal(audioSource(value), null);
  }
  const url = "https://example.org/audio.mp3?token=abc";
  assert.equal(audioSource(" " + url + " "), url);
});
