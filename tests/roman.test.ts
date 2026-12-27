import test from "node:test";
import assert from "node:assert/strict";
import {
  languages,
  romanPhrases,
  phrases,
  hasNative,
  needsConversion,
  type Locale,
} from "../src/lib/languages";
import { relay } from "../src/server/relay";
import { speak } from "../src/client/speech";

for (const locale of Object.keys(languages) as Locale[]) {
  if (locale === "en-IN") continue;
  test(
    locale + " converts both directions and speaks the selected language",
    async (t) => {
      for (const [i, phrase] of phrases[locale].entries()) {
        assert(hasNative(phrase, locale));
        assert(!needsConversion(phrase, locale));
        assert(needsConversion(romanPhrases[locale][i]!, locale));
      }
      for (const latin of [true, false]) {
        const request = new Request("http://localhost:3000/api/script", {
          method: "POST",
          headers: {
            host: "localhost:3000",
            origin: "http://localhost:3000",
            "x-language": locale,
            "x-script": latin ? "latin" : "native",
          },
          body: latin ? phrases[locale][0] : romanPhrases[locale][0],
        });
        const result = await relay(
          request,
          "script",
          "mock",
          async (_, options) => {
            const body = JSON.parse(String(options.body));
            assert.equal(body.source_language_code, latin ? locale : "en-IN");
            assert.equal(body.target_language_code, latin ? "en-IN" : locale);
            return Response.json({
              transliterated_text: latin
                ? romanPhrases[locale][0]
                : phrases[locale][0],
            });
          },
        );
        assert.equal(result.status, 200);
      }
      const calls: string[] = [];
      t.mock.method(
        globalThis,
        "fetch",
        async (path: string, opts: RequestInit) => {
          calls.push(path);
          assert.equal(new Headers(opts.headers).get("X-Language"), locale);
          if (path === "/api/script")
            return Response.json({ value: phrases[locale][0] });
          assert.equal(opts.body, phrases[locale][0]);
          return Response.json({}, { status: 503 });
        },
      );
      await assert.rejects(
        speak("sample", locale, new AbortController().signal),
        /Speech request failed/,
      );
      assert.deepEqual(calls, ["/api/script", "/api/speak"]);
    },
  );
}
test("Tamil speech stops if transliteration only returns Latin text", async (t) => {
  const mock = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ value: "hello" }),
  );
  await assert.rejects(
    speak("vanakkam", "ta-IN", new AbortController().signal),
    /convert/,
  );
  assert.equal(mock.mock.calls.length, 1);
});
