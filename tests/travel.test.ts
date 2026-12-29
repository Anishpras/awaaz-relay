import { test } from "node:test";
import assert from "node:assert/strict";
import { translatePhrase } from "../src/client/speech";

test("translation sends only the typed phrase with its source and target, without speaking", async (t) => {
  const requests: string[] = [];
  const signal = new AbortController().signal;
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    requests.push(url);
    assert.equal(init.body, "Is this the train to Pune?");
    assert.equal(init.signal, signal);
    const h = new Headers(init.headers);
    assert.equal(h.get("x-language"), "en-IN");
    assert.equal(h.get("x-target-language"), "mr-IN");
    return Response.json({ value: "ही पुण्याला जाणारी ट्रेन आहे का?" });
  });
  assert.equal(
    await translatePhrase(
      "Is this the train to Pune?",
      "en-IN",
      "mr-IN",
      signal,
    ),
    "ही पुण्याला जाणारी ट्रेन आहे का?",
  );
  assert.deepEqual(requests, ["/api/translate"]);
});
test("romanized input is converted before translation", async (t) => {
  const requests: string[] = [];
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    requests.push(url);
    if (url === "/api/script") return Response.json({ value: "स्टेशन कहाँ है?" });
    assert.equal(init.body, "स्टेशन कहाँ है?");
    return Response.json({ value: "Where is the station?" });
  });
  assert.equal(
    await translatePhrase(
      "Station kahan hai?",
      "hi-IN",
      "en-IN",
      new AbortController().signal,
    ),
    "Where is the station?",
  );
  assert.deepEqual(requests, ["/api/script", "/api/translate"]);
});
test("empty and failed responses never become spoken translations", async (t) => {
  for (const res of [
    Response.json({ value: " " }),
    Response.json({ value: "failed" }, { status: 502 }),
  ]) {
    const mock = t.mock.method(globalThis, "fetch", async () => res);
    await assert.rejects(
      translatePhrase("Hello", "en-IN", "hi-IN", new AbortController().signal),
      /Translation unavailable/,
    );
    mock.mock.restore();
  }
});
