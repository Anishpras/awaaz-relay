import test from "node:test";
import assert from "node:assert/strict";
import { relay } from "../src/server/relay";
import { wav } from "../src/lib/audio";
import { languages, phrases, isLocale } from "../src/lib/languages";
const host = "127.0.0.1:4173";
function request(body: BodyInit, headers: Record<string, string> = {}) {
  return new Request("http://" + host, {
    method: "POST",
    headers: {
      host,
      origin: "http://" + host,
      "x-language": "hi-IN",
      ...headers,
    },
    body,
  });
}
test("rejects foreign origins, unexpected locales and invalid payloads before sending", async () => {
  const call = (body: BodyInit, headers?: Record<string, string>) =>
    relay(request(body, headers), "speak", "private", async () =>
      assert.fail(),
    );
  assert.equal(
    (await call("hello", { origin: "https://example.com" })).status,
    403,
  );
  assert.equal(
    (await call("hello", { "x-language": "constructor" })).status,
    400,
  );
  assert.equal((await call("a".repeat(401))).status, 400);
  assert.equal((await call("a".repeat(2001))).status, 413);
  assert.equal(
    (await relay(request("not audio"), "listen", "private")).status,
    400,
  );
});
test("no key means no voice calls", async () => {
  assert.equal((await relay(request("hello"), "speak", "")).status, 503);
});
test("Saaras receives a WAV and the selected locale", async () => {
  const result = await relay(
    request(wav([1, 0, -1])),
    "listen",
    "private",
    async (url, { body, headers }) => {
      assert.equal(url, "https://api.sarvam.ai/speech-to-text");
      assert.equal(headers["api-subscription-key"], "private");
      assert.ok(body instanceof FormData);
      assert.equal(body.get("model"), "saaras:v4");
      assert.equal(body.get("language_code"), "hi-IN");
      const file = body.get("file");
      assert.ok(file instanceof Blob);
      assert.equal(file.type, "audio/wav");
      return Response.json({ transcript: "नमस्ते" });
    },
  );
  assert.deepEqual(await result.json(), { value: "नमस्ते" });
});
test("Bulbul receives typed text", async () => {
  const result = await relay(
    request("नमस्ते"),
    "speak",
    "private",
    async (url, { body }) => {
      assert.equal(url, "https://api.sarvam.ai/text-to-speech");
      assert.ok(typeof body === "string");
      assert.deepEqual(JSON.parse(body), {
        model: "bulbul:v3",
        speaker: "shubh",
        language_code: "hi-IN",
        text: "नमस्ते",
      });
      return Response.json({ audios: ["YWJj"] });
    },
  );
  assert.deepEqual(await result.json(), { value: "YWJj" });
});
test("invalid upstream data and private error bodies stay off the client", async () => {
  for (const response of [
    new Response("private", { status: 429 }),
    Response.json({ audios: [] }),
  ]) {
    const result = await relay(
      request("hello"),
      "speak",
      "private",
      async () => response,
    );
    assert.equal(result.status, 502);
    assert.doesNotMatch(await result.text(), /private/);
  }
});
test("every language offers four shortcuts and a sample exchange", () => {
  for (const locale of Object.keys(languages)) {
    assert.ok(isLocale(locale));
    assert.equal(phrases[locale].length, 6);
    assert.ok(phrases[locale].every(Boolean));
  }
});
