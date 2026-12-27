import test from "node:test";
import assert from "node:assert/strict";
import { readPreferences } from "../src/lib/preferences";
test("restores only language, writing system and text size", () => {
  const settings = { locale: "ta-IN", roman: true, large: true };
  assert.deepEqual(
    readPreferences(JSON.stringify({ ...settings, reply: "private" })),
    settings,
  );
  for (const value of [
    null,
    "{",
    "null",
    '{"locale":"xx","roman":true,"large":true}',
    '{"locale":"ta-IN","roman":"false","large":false}',
  ])
    assert.equal(readPreferences(value), undefined);
});
