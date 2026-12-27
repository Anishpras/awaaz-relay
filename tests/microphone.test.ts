import test from "node:test";
import assert from "node:assert/strict";
import { microphoneError, validateRecording } from "../src/lib/microphone";
test("distinguishes blocked, missing and busy microphones", () => {
  for (const [code, description] of [
    ["NotAllowedError", /blocked/],
    ["NotFoundError", /No microphone/],
    ["NotReadableError", /Close other apps/],
  ] as const) {
    assert.match(
      microphoneError(new DOMException("private device details", code)),
      description,
    );
  }
  assert.doesNotMatch(microphoneError(new Error("private")), /private/);
});
test("reports short recordings separately from silence", () => {
  assert.throws(
    () => validateRecording(new Float32Array(159999)),
    /ended early/,
  );
  const sample = new Float32Array(192000);
  assert.throws(() => validateRecording(sample), /too quiet/);
  sample[1] = -0.4;
  assert.doesNotThrow(() => validateRecording(sample));
});
