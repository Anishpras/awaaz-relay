import { test } from "node:test";
import assert from "node:assert/strict";
import {
  insertReply,
  saveReply,
  readReplies,
  repliesKey,
} from "../src/lib/quick-replies";
test("saved phrases preserve script and separate languages", () => {
  const a = saveReply([], "  अभी नहीं  ");
  assert.deepEqual(readReplies(JSON.stringify(a)), [
    { text: "अभी नहीं", pinned: true },
  ]);
  assert.notEqual(repliesKey("hi-IN"), repliesKey("ta-IN"));
  assert.throws(() => saveReply(a, "अभी नहीं"));
  assert.throws(() => saveReply(a, " "));
  assert.throws(() => saveReply(a, "x".repeat(401)));
});
test("edits preserve pin state and reject corrupt storage", () => {
  const row = { text: "No", pinned: false };
  assert.deepEqual(saveReply([row], "Maybe", row), [
    { text: "Maybe", pinned: false },
  ]);
  assert.throws(() => readReplies('[{"text":"Hi","pinned":1}]'));
  assert.deepEqual(readReplies(null), []);
});
test("insert respects selection, word boundaries and the composer limit", () => {
  assert.deepEqual(insertReply("I will go", "might", 2, 6), {
    next: "I might go",
    cursor: 7,
  });
  assert.equal(
    insertReply("Papa", "one minute", 4, 4)?.next,
    "Papa one minute",
  );
  assert.equal(insertReply("a".repeat(399), "b", 399, 399), null);
});
