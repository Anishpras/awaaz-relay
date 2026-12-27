import { test } from "node:test";
import assert from "node:assert/strict";
import { familyTask } from "../src/lib/family";
import { session, family, capabilities, readDraft } from "../src/server/agents";

const cfg = {
  SARVAM_VOICE_ORG_ID: "team",
  SARVAM_VOICE_WORKSPACE_ID: "practice",
  SARVAM_VOICE_APP_ID: "family",
  SARVAM_VOICE_API_KEY: "example",
  SARVAM_FAMILY_AGENT_ID: "fake",
  SARVAM_API_KEY: "example",
};
const origin = "http://localhost:3000";
function request(voice: boolean, consent = true) {
  return new Request(origin + "/api/test", {
    method: voice ? "GET" : "POST",
    headers: {
      host: "localhost:3000",
      origin,
      "sec-fetch-site": consent ? "same-origin" : "cross-site",
      "x-relay-practice": "start",
      "x-family-consent": consent ? "reviewed" : "no",
    },
    body: voice ? undefined : "Could you bring my sweater?",
  });
}
const events =
  'data: {"type":"text-delta","delta":"Please bring "}\n\ndata: {"type":"text-delta","delta":"my sweater."}\n\ndata: {"type":"finish"}\n';
test("optional agent controls require configuration and never return keys", () => {
  assert.deepEqual(capabilities({}), {
    voicePractice: null,
    familyAgent: false,
  });
  assert.equal(
    capabilities({ ...cfg, SARVAM_VOICE_APP_ID: "../other" }).voicePractice,
    null,
  );
  assert(!JSON.stringify(capabilities(cfg)).includes("example"));
});
test("unapproved requests stop before contacting Sarvam", async () => {
  const denied: typeof fetch = async () => assert.fail();
  assert.equal((await session(request(true, false), cfg, denied)).status, 403);
  assert.equal((await family(request(false, false), cfg, denied)).status, 400);
});
test("voice signing fixes the workspace and does not forward provider metadata", async () => {
  const response = await session(request(true), cfg, async (url, opts) => {
    assert.equal(
      String(url),
      "https://apps.sarvam.ai/api/app-runtime/orgs/team/workspaces/practice/apps/family/url?interaction_type=call",
    );
    assert.equal(new Headers(opts?.headers).get("X-API-Key"), "example");
    return Response.json({
      url: "wss://apps.sarvam.ai/practice",
      reference_id: "abc",
      extra: "hidden",
    });
  });
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(await response.json(), {
    url: "wss://apps.sarvam.ai/practice",
    reference_id: "abc",
  });
});
test("only the reviewed draft enters a fresh session and cleanup is requested", async () => {
  const methods: string[] = [];
  const response = await family(request(false), cfg, async (url, options) => {
    methods.push(options?.method ?? "");
    if (options?.method === "DELETE") {
      assert(String(url).endsWith("/conversations/one"));
      return new Response();
    }
    const input = JSON.parse(String(options?.body));
    if (String(url).endsWith("/conversations")) {
      assert.deepEqual(input, { agentId: "fake" });
      return Response.json({ id: "one" });
    }
    assert.equal(
      input.message.parts[0].text,
      familyTask("Could you bring my sweater?"),
    );
    return new Response(events);
  });
  assert.deepEqual(await response.json(), {
    value: "Please bring my sweater.",
  });
  assert.deepEqual(methods, ["POST", "POST", "DELETE"]);
});
test("empty, overlong and partial drafts never replace user text", () => {
  assert.throws(() => familyTask(" "));
  assert.throws(() => familyTask("x".repeat(2001)));
  assert.throws(() => readDraft(events.split('data: {"type":"finish"}')[0]!));
  assert.throws(() => readDraft('data: {"type":"error"}\n' + events));
});

test("Cowork rejects truncated or tool-only completions even with a done marker", () => {
  for (const finishReason of ["length", "tool-calls", "content-filter"]) {
    const partial = events.replace(
      '{"type":"finish"}',
      JSON.stringify({ type: "finish", finishReason }),
    );
    assert.throws(() => readDraft(partial + "data: [DONE]\n"));
  }
});
test("Cowork quotes a mixed-script note without changing its wording", () => {
  const message = 'कल "maybe" at 5, please wait mat karna.\nNo calls.';
  assert.equal(JSON.parse(familyTask(message).split("\n").at(-1)!), message);
});
test("failed Cowork responses still request session cleanup", async () => {
  const methods: string[] = [];
  const response = await family(request(false), cfg, async (url, options) => {
    methods.push(options?.method ?? "");
    if (String(url).endsWith("/conversations"))
      return Response.json({ id: "temp" });
    return new Response(null, { status: 503 });
  });
  assert.equal(response.status, 502);
  assert.deepEqual(methods, ["POST", "POST", "DELETE"]);
});
