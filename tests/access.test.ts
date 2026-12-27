import test from "node:test";
import assert from "node:assert/strict";
import { allowedOrigin, createLimiter } from "../src/server/access";
import { relay, configuredKey } from "../src/server/relay";
const host = "awaaz-relay-eight.vercel.app";
const request = (name = host, origin = "https://" + name, ip = "192.0.2.1") =>
  new Request("https://" + name + "/api/speak", {
    method: "POST",
    headers: {
      host: name,
      origin,
      "x-language": "hi-IN",
      "x-vercel-forwarded-for": ip,
    },
    body: "नमस्ते",
  });
test("only the canonical HTTPS deployment can use the production key", async (t) => {
  const old = process.env;
  process.env = {
    ...old,
    VERCEL: "1",
    VERCEL_ENV: "production",
    SARVAM_API_KEY: "  example  ",
  };
  t.after(() => {
    process.env = old;
  });
  assert.equal(configuredKey(request()), "example");
  for (const bad of [
    "localhost:3000",
    "preview.vercel.app",
    host + ".example.com",
    "127.0.0.1",
  ])
    assert.equal(configuredKey(request(bad)), undefined);
  for (const bad of ["http://" + host, "https://other.test", "null", ""])
    assert.equal(
      (
        await relay(request(host, bad), "speak", undefined, async () =>
          assert.fail(),
        )
      ).status,
      403,
    );
  const result = await relay(request(), "speak", undefined, async (_, opts) => {
    assert.equal(opts.headers["api-subscription-key"], "example");
    return Response.json({ audios: ["YWJj"] });
  });
  assert.deepEqual(await result.json(), { value: "YWJj" });
  process.env.VERCEL_ENV = "preview";
  assert.equal(allowedOrigin(request()), undefined);
  process.env.VERCEL_ENV = "production";
  process.env.SARVAM_API_KEY = " ";
  assert.equal(configuredKey(request()), undefined);
});
test("production limits per client and instance, then recovers", () => {
  const allow = createLimiter();
  for (let i = 0; i < 8; i++) {
    const req = request(host, undefined, "192.0.2." + i);
    for (let j = 0; j < 3; j++) assert.ok(allow(req, 10, 500));
    assert.equal(allow(req, 1, 800), false);
  }
  assert.equal(allow(request(host, undefined, "192.0.2.99"), 1, 900), false);
  assert.ok(allow(request(), 1, 60000));
});
