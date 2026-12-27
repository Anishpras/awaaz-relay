import test from "node:test";
import assert from "node:assert/strict";
import { relay } from "../src/server/relay";
import { wav } from "../src/lib/audio";
import { languages, phrases, isLocale } from "../src/lib/languages";
const host = "localhost:3000";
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
  assert.equal(Object.keys(languages).length, 11);
  for (const locale of Object.keys(languages)) {
    assert.ok(isLocale(locale));
    assert.equal(phrases[locale].length, 6);
    assert.ok(phrases[locale].every(Boolean));
  }
});

test("Saaras preserves WAV bytes across all supported locales and four sample rates", async () => {
  for (const locale of Object.keys(languages)) {
    for (const rate of [8000, 16000, 24000, 48000]) {
      const samples = Float32Array.from(
        { length: rate / 10 },
        (_, i) => 0.125 * Math.sin((2 * Math.PI * 440 * i) / rate),
      );
      const original = wav(samples, rate);
      const response = await relay(
        request(original, { "x-language": locale }),
        "listen",
        "test-only",
        async (_, { body }) => {
          assert.ok(body instanceof FormData);
          assert.equal(body.get("language_code"), locale);
          assert.equal(body.get("mode"), "transcribe");
          const file = body.get("file");
          assert.ok(file instanceof File);
          assert.equal(file.name, "phrase.wav");
          assert.deepEqual(
            new Uint8Array(await file.arrayBuffer()),
            new Uint8Array(original),
          );
          return Response.json({ transcript: "" });
        },
      );
      assert.equal(response.status, 200, locale + " at " + rate + " Hz");
      assert.deepEqual(await response.json(), { value: "" });
    }
  }
});

test("base64 text is rejected before upload, even when it represents valid WAV", async () => {
  const encoded = Buffer.from(wav([0.25, 0, -0.25])).toString("base64");
  const result = await relay(
    request(encoded),
    "listen",
    "test-only",
    async () => assert.fail(),
  );
  assert.equal(result.status, 400);
});

test("all supported languages round-trip a full reply without changing Unicode text", async () => {
  for (const locale of Object.keys(languages)) {
    assert.ok(isLocale(locale));
    const text = phrases[locale][5];
    const response = await relay(
      request(text, { "x-language": locale }),
      "speak",
      "test-only",
      async (_, { body }) => {
        assert.ok(typeof body === "string");
        const payload = JSON.parse(body);
        assert.equal(payload.language_code, locale);
        assert.equal(payload.text, text);
        return Response.json({ audios: ["YWJj"] });
      },
    );
    assert.equal(response.status, 200, locale);
  }
});

test("translation sends one caption for every supported source and target pair", async () => {
  for (const source of Object.keys(languages))
    for (const target of Object.keys(languages)) {
      const response = await relay(
        request("नमस्ते", { "x-language": source, "x-target-language": target }),
        "translate",
        "test",
        async (url, { body }) => {
          assert.equal(url, "https://api.sarvam.ai/translate");
          assert.equal(typeof body, "string");
          assert.deepEqual(JSON.parse(String(body)), {
            model: "sarvam-translate:v1",
            input: "नमस्ते",
            source_language_code: source,
            target_language_code: target,
          });
          return Response.json({ translated_text: "Hello" });
        },
      );
      if (source === target) assert.equal(response.status, 400);
      else assert.deepEqual(await response.json(), { value: "Hello" });
    }
});
test("reply drafts use the caption as user content and only return editable text", async () => {
  const response = await relay(
    request("चाय पियोगे?"),
    "suggest",
    "test",
    async (url, { body }) => {
      assert.equal(url, "https://api.sarvam.ai/v2/chat/completions");
      const data = JSON.parse(String(body));
      assert.equal(data.model, "sarvam-105b-conversations");
      assert.equal(data.messages.length, 2);
      assert.match(data.messages[0].content, /hi-IN/);
      assert.deepEqual(data.messages[1], {
        role: "user",
        content: "चाय पियोगे?",
      });
      return Response.json({ choices: [{ message: { content: "एक मिनट" } }] });
    },
  );
  assert.deepEqual(await response.json(), { value: "एक मिनट" });
});
test("caption tools require a key, validate target languages and reject unusable output", async () => {
  const unexpected = async () => assert.fail();
  for (const mode of ["suggest", "translate"] as const) {
    assert.equal(
      (await relay(request("text"), mode, "", unexpected)).status,
      503,
    );
    assert.equal(
      (
        await relay(
          request("text", { origin: "https://example.com" }),
          mode,
          "test",
          unexpected,
        )
      ).status,
      403,
    );
  }
  assert.equal(
    (
      await relay(
        request("text", { "x-target-language": "invalid" }),
        "translate",
        "test",
        unexpected,
      )
    ).status,
    400,
  );
  for (const content of [" ", "a".repeat(401), null]) {
    const result = await relay(request("text"), "suggest", "test", async () =>
      Response.json({ choices: [{ message: { content } }] }),
    );
    assert.equal(result.status, 502);
  }
});

test("Prism checks only the draft and rejects invalid probabilities", async () => {
  for (const score of [0, 0.49, 0.5, 1, 2, -1, null, "1"]) {
    const response = await relay(
      request("I will call"),
      "review",
      "test",
      async (url, options) => {
        assert.equal(url, "https://api.sarvam.ai/v2/systemone");
        const body = JSON.parse(String(options.body));
        assert.equal(body.model, "sarvam-prism");
        assert.equal(body.state, "I will call");
        assert.equal(body.questions.commitment.type, "noul");
        return Response.json({ answers: { commitment: { noul: score } } });
      },
    );
    if (typeof score !== "number" || score < 0 || score > 1)
      assert.equal(response.status, 502);
    else
      assert.deepEqual(await response.json(), {
        value: score >= 0.5 ? "possible" : "unlikely",
      });
  }
  assert.equal((await relay(request("hello"), "review", "")).status, 503);
});

test("Hinglish swaps script without translating the sentence", async () => {
  for (const latin of [true, false]) {
    const response = await relay(
      request(latin ? "कल" : "Kal", { "x-script": latin ? "latin" : "native" }),
      "script",
      "key",
      async (url, options) => {
        assert.equal(url, "https://api.sarvam.ai/transliterate");
        const data = JSON.parse(String(options.body));
        assert.equal(data.source_language_code, latin ? "hi-IN" : "en-IN");
        assert.equal(data.target_language_code, latin ? "en-IN" : "hi-IN");
        return Response.json({ transliterated_text: latin ? "Kal" : "कल" });
      },
    );
    assert.deepEqual(await response.json(), { value: latin ? "Kal" : "कल" });
  }
});
test("Dictate sends the chosen Hindi script with the audio clip", async () => {
  for (const script of ["native", "latin"]) {
    const response = await relay(
      request(wav([0.1, 0.2]), { "x-script": script }),
      "dictate",
      "key",
      async (url, options) => {
        assert.equal(url, "https://api.sarvam.ai/v2/dictate");
        assert.ok(options.body instanceof FormData);
        assert.equal(
          options.body.get("mode"),
          script === "latin" ? "translit" : "transcribe",
        );
        return Response.json({ text: "test" });
      },
    );
    assert.equal(response.status, 200);
  }
});
test("Simplify sends the original to Gemma through Token Factory", async () => {
  const r = await relay(
    request("कल घर आना"),
    "simplify",
    "key",
    async (url, o) => {
      assert.equal(url, "https://api.sarvam.ai/v2/chat/completions");
      const data = JSON.parse(String(o.body));
      assert.equal(data.model, "gemma4");
      assert.equal(data.messages[1].content, "कल घर आना");
      return Response.json({
        choices: [{ message: { content: "कल घर आना" } }],
      });
    },
  );
  assert.equal(r.status, 200);
});
test("rejects non-image notes and unconfigured tools before sending", async () => {
  assert.equal((await relay(request("photo"), "document", "test")).status, 400);
  for (const op of ["document", "dictate", "script", "simplify"] as const)
    assert.equal((await relay(request("test"), op, "")).status, 503);
});

test("preset speech uses an allowlisted voice and ignores profile fields", async () => {
  const r = await relay(
    request("hello", {
      "x-speaker": "priya",
      "x-name": "Mira",
      "x-gender": "Male",
    }),
    "speak",
    "key",
    async (_, init) => {
      assert.deepEqual(JSON.parse(String(init.body)), {
        model: "bulbul:v3",
        speaker: "priya",
        language_code: "hi-IN",
        text: "hello",
      });
      return Response.json({ audios: ["audio"] });
    },
  );
  assert.equal(r.status, 200);
  assert.equal(
    (
      await relay(
        request("hello", { "x-speaker": "constructor" }),
        "speak",
        "key",
        async () => assert.fail(),
      )
    ).status,
    400,
  );
});

test("cloning requires consent and a bounded mono WAV, never a saved voice ID", async () => {
  function form(consent: boolean, length = 192000) {
    const f = new FormData();
    f.set("text", "Hello");
    f.set(
      "sample",
      new Blob([wav(new Float32Array(length))], { type: "audio/wav" }),
      "demo.wav",
    );
    if (consent) f.set("consent", "own-voice");
    return request(f);
  }
  for (const req of [form(false), form(true, 1500), form(true, 242000)])
    assert.equal(
      (await relay(req, "clone", "key", async () => assert.fail())).status,
      400,
    );
  const res = await relay(form(true), "clone", "key", async (url, opts) => {
    assert.equal(url, "https://api.sarvam.ai/voices/clone");
    assert(opts.body instanceof FormData);
    assert.deepEqual(
      [...opts.body.keys()],
      ["text", "language_code", "ref_audio"],
    );
    return Response.json({ audio_b64: "generated" });
  });
  assert.deepEqual(await res.json(), { value: "generated" });
  assert.equal(res.headers.get("cache-control"), "no-store");
});
