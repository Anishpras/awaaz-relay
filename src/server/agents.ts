import { allowedOrigin, admit } from "./access";
import { readBody } from "./relay";
import { familyTask } from "../lib/family";

type Settings = Record<string, string | undefined>;
const id = (v?: string) =>
  v && /^[a-zA-Z0-9_-]{1,128}$/.test(v) ? v : undefined;
const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
export function capabilities(env: Settings = process.env) {
  const org_id = id(env.SARVAM_VOICE_ORG_ID),
    workspace_id = id(env.SARVAM_VOICE_WORKSPACE_ID),
    app_id = id(env.SARVAM_VOICE_APP_ID);
  return {
    voicePractice:
      org_id && workspace_id && app_id && env.SARVAM_VOICE_API_KEY?.trim()
        ? { org_id, workspace_id, app_id }
        : null,
    familyAgent: !!(
      id(env.SARVAM_FAMILY_AGENT_ID) && env.SARVAM_API_KEY?.trim()
    ),
  };
}
function guard(r: Request) {
  const origin = allowedOrigin(r);
  const sameSite =
    r.method === "GET"
      ? r.headers.get("sec-fetch-site") === "same-origin" &&
        r.headers.get("x-relay-practice") === "start"
      : r.headers.get("origin") === origin;
  if (
    !origin ||
    !sameSite ||
    (r.headers.has("origin") && r.headers.get("origin") !== origin)
  )
    return json({ error: "Invalid origin" }, 403);
  if (origin.startsWith("https:") && !admit(r, 10))
    return json({ error: "Try again in a minute." }, 429);
}
export async function session(
  r: Request,
  env: Settings = process.env,
  send = fetch,
) {
  const blocked = guard(r);
  if (blocked) return blocked;
  const v = capabilities(env).voicePractice;
  if (!v) return json({ error: "Voice practice unavailable." }, 503);
  // Never accept workspace IDs, arbitrary target URLs or credentials from the browser.
  const url =
    "https://apps.sarvam.ai/api/app-runtime/orgs/" +
    v.org_id +
    "/workspaces/" +
    v.workspace_id +
    "/apps/" +
    v.app_id +
    "/url?interaction_type=call";
  try {
    const response = await send(url, {
      headers: { "X-API-Key": env.SARVAM_VOICE_API_KEY!.trim() },
      signal: AbortSignal.any([r.signal, AbortSignal.timeout(10000)]),
      redirect: "error",
      cache: "no-store",
    });
    if (!response.ok) throw Error();
    const data = await response.json();
    if (
      typeof data.url !== "string" ||
      new URL(data.url).protocol !== "wss:" ||
      !new URL(data.url).hostname.endsWith(".sarvam.ai") ||
      !data.reference_id ||
      typeof data.reference_id !== "string"
    )
      throw Error();
    return json({ url: data.url, reference_id: data.reference_id });
  } catch {
    return json({ error: "Could not start voice practice." }, 502);
  }
}

export function readDraft(events: string) {
  let draft = "",
    finished = false;
  for (const line of events.split(/\r?\n/)) {
    if (!line.startsWith("data:")) continue;
    const data = line.slice(5).trim();
    if (data === "[DONE]") {
      finished = true;
      break;
    }
    const event = JSON.parse(data);
    if (
      ["error", "abort"].includes(event.type) ||
      (event.finishReason != null && event.finishReason !== "stop")
    )
      throw Error();
    if (event.type === "text-delta" && typeof event.delta === "string")
      draft += event.delta;
    if (event.type === "finish") finished = true;
  }
  if (!finished || !draft.trim() || draft.length > 2000) throw Error();
  return draft.trim();
}
export async function family(
  r: Request,
  env: Settings = process.env,
  send = fetch,
) {
  const blocked = guard(r);
  if (blocked) return blocked;
  if (!capabilities(env).familyAgent)
    return json({ error: "Drafting unavailable." }, 503);
  if (r.headers.get("x-family-consent") !== "reviewed")
    return json({ error: "Review the draft first." }, 400);
  const bytes = await readBody(r, 8000);
  if (!bytes) return json({ error: "Draft too long." }, 413);
  let prompt: string;
  try {
    prompt = familyTask(
      new TextDecoder("utf-8", { fatal: true }).decode(bytes),
    );
  } catch {
    return json({ error: "Invalid draft." }, 400);
  }
  const agentId = env.SARVAM_FAMILY_AGENT_ID;
  const headers = {
    Authorization: "Bearer " + env.SARVAM_API_KEY!.trim(),
    "X-Panja-Origin": "managed_agents",
    "Content-Type": "application/json",
  };
  const base = "https://chat.sarvamclaw.sarvam.ai/v1/";
  const signal = AbortSignal.any([r.signal, AbortSignal.timeout(35000)]);
  async function post(path: string, data: unknown) {
    const response = await send(base + path, {
      method: "POST",
      headers,
      signal,
      body: JSON.stringify(data),
      redirect: "error",
      cache: "no-store",
    });
    if (!response.ok) throw Error();
    return response;
  }
  let conversation: string | undefined;
  try {
    conversation = id(
      (await (await post("conversations", { agentId })).json()).id,
    );
    if (!conversation) throw Error();
    const response = await post("responses", {
      agentId,
      id: conversation,
      message: {
        id: crypto.randomUUID(),
        role: "user",
        parts: [{ type: "text", text: prompt }],
      },
    });
    const value = readDraft(await response.text());
    return json({ value });
  } catch {
    return json(
      { error: "Could not prepare a draft. Your text is unchanged." },
      502,
    );
  } finally {
    if (conversation)
      await send(base + "conversations/" + conversation, {
        method: "DELETE",
        headers,
        redirect: "error",
        signal: AbortSignal.timeout(3500),
      }).catch(() => {});
  }
}
