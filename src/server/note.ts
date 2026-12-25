import { setTimeout as wait } from "node:timers/promises";
import type { Locale } from "../lib/languages";
const base = "https://api.sarvam.ai/doc-ai/v1/job/";
const error = (status: number) =>
  Response.json({ error: "Could not read the note." }, { status });
export function noteText(result: unknown) {
  const data = result as {
    documents?: { pages?: { blocks?: { text?: unknown }[] }[] }[];
  } | null;
  return (
    data?.documents
      ?.flatMap(
        (doc) =>
          doc.pages?.flatMap(
            (page) =>
              page.blocks?.map((b) =>
                typeof b.text === "string" ? b.text.trim() : "",
              ) ?? [],
          ) ?? [],
      )
      .filter(Boolean)
      .join("\n") ?? ""
  );
}
export async function parseNote(
  bytes: Uint8Array<ArrayBuffer>,
  locale: Locale,
  key: string,
  abort: AbortSignal,
  send = fetch,
) {
  const png = [137, 80, 78, 71, 13, 10, 26, 10].every((v, i) => bytes[i] === v);
  if (!png && !(bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255))
    return error(400);
  const ext = png ? "png" : "jpeg";
  const form = new FormData();
  form.set("file", new Blob([bytes], { type: "image/" + ext }), "note." + ext);
  form.set("language", locale);
  form.set("output_format", "md");
  const signal = AbortSignal.any([abort, AbortSignal.timeout(60000)]);
  async function call(path: string, body?: FormData) {
    const response = await send(base + path, {
      headers: { "api-subscription-key": key },
      method: body ? "POST" : "GET",
      body,
      signal,
      redirect: "error",
      cache: "no-store",
    });
    if (!response.ok) throw Error();
    return response.json();
  }
  const job = await call("parse", form);
  if (typeof job.job_id !== "string" || !/^[-_a-z0-9]+$/i.test(job.job_id))
    return error(502);
  let state = job.status;
  while (state !== "completed") {
    if (["failed", "rejected", "partially_completed"].includes(state))
      return error(502);
    await wait(1600, undefined, { signal });
    state = (await call(job.job_id + "/status")).status;
  }
  const value = noteText(await call(job.job_id + "/results"));
  return value
    ? Response.json({ value }, { headers: { "Cache-Control": "no-store" } })
    : error(422);
}
