import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
for (const part of ["question", "answer"]) {
  test(
    "Bundled " + part + " has distinct playable Hindi and Tamil WAVs",
    () => {
      const clips = ["", "-ta"].map((suffix) =>
        readFileSync("public/practice/" + part + suffix + ".wav"),
      );
      for (const clip of clips) {
        assert.equal(clip.toString("ascii", 0, 4), "RIFF");
        assert.equal(clip.toString("ascii", 8, 12), "WAVE");
        assert.ok(clip.length > 32000);
      }
      assert.notDeepEqual(clips[0], clips[1]);
    },
  );
}
