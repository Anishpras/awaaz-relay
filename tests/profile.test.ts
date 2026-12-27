import test from "node:test";
import assert from "node:assert/strict";
import { readProfile, initial } from "../src/lib/profile";
test("profile only remembers allowed settings and never couples gender and voice", () => {
  const choice = { name: "Mira", gender: "Male", voice: "priya" };
  assert.deepEqual(
    readProfile(JSON.stringify({ ...choice, clip: "private" })),
    choice,
  );
  assert.deepEqual(readProfile(JSON.stringify(initial)), initial);
  for (const invalid of [
    null,
    "broken",
    JSON.stringify({ ...choice, voice: "mine" }),
    JSON.stringify({ ...choice, name: "x".repeat(41) }),
  ])
    assert.equal(readProfile(invalid), null);
});
