import test from "node:test";
import assert from "node:assert/strict";
import { parseNote } from "../src/server/note";
test("documents preserve block order and do not expose job metadata", async () => {
  const r = await parseNote(
    new Uint8Array([255, 216, 255]),
    "hi-IN",
    "test",
    new AbortController().signal,
    async (url, init) => {
      if (init?.method === "POST") {
        assert.ok(init.body instanceof FormData);
        assert.equal(init.body.get("language"), "hi-IN");
        return Response.json({ status: "completed", job_id: "sample" });
      }
      assert.equal(url, "https://api.sarvam.ai/doc-ai/v1/job/sample/results");
      return Response.json({
        documents: [
          { pages: [{ blocks: [{ text: " Hello " }, { text: "World" }] }] },
        ],
      });
    },
  );
  assert.deepEqual(await r.json(), { value: "Hello\nWorld" });
  assert.equal(r.headers.get("Cache-Control"), "no-store");
});
test("failed jobs stop without fetching partial output", async () => {
  const r = await parseNote(
    new Uint8Array([255, 216, 255]),
    "en-IN",
    "test",
    new AbortController().signal,
    async () => Response.json({ status: "failed", job_id: "sample" }),
  );
  assert.equal(r.status, 502);
});
