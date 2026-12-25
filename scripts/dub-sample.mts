import { readFile, writeFile } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";

// Content Studio build tool. Never upload microphone captures or user files.
const part = process.argv[2];
if (part !== "answer" && part !== "question")
  throw Error("Choose question or answer.");
const root = "https://api.sarvam.ai/dubbing/jobs";
const key = process.env.SARVAM_API_KEY;
if (!key) throw Error("Configure SARVAM_API_KEY locally first.");
type Export = {
  target_language: string;
  export_type: string;
  status: string;
  download_url?: string;
};
type Data = {
  job_id?: string;
  upload_url?: string;
  status?: string;
  exports?: Export[];
  voice_cloning?: boolean;
};
async function api(path: string, body?: object): Promise<Data> {
  const response = await fetch(root + path, {
    method: body ? "POST" : "GET",
    headers: {
      "api-subscription-key": key!,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(25000),
    redirect: "error",
  });
  if (!response.ok)
    throw Error("Dubbing request failed (" + response.status + ").");
  return (await response.json()).data;
}
async function transfer(link: string, body?: Buffer) {
  const url = new URL(link);
  if (
    url.protocol !== "https:" ||
    (!["api.sarvam.ai", "saas-prod-studio-app.s3.amazonaws.com"].includes(
      url.hostname,
    ) &&
      !url.hostname.endsWith(".blob.core.windows.net"))
  )
    throw Error("Unknown media host " + url.hostname);
  const r = await fetch(url, {
    method: body ? "PUT" : "GET",
    headers: body
      ? {
          "Content-Type": "audio/wav",
          ...(url.hostname.endsWith(".blob.core.windows.net")
            ? { "x-ms-blob-type": "BlockBlob" }
            : {}),
        }
      : {},
    body: body ? new Uint8Array(body) : undefined,
    redirect: "error",
    signal: AbortSignal.timeout(30000),
  });
  if (!r.ok) throw Error("File transfer failed (" + r.status + ").");
  return r;
}
async function run() {
  let id = process.env.DUB_JOB_ID;
  if (!id) {
    const file = await readFile("public/practice/" + part + ".wav");
    const job = await api("", {
      src_lang: "hi-IN",
      target_langs: ["ta-IN"],
      voice_cloning: false,
      voice_id: "ishita",
      num_speakers: 1,
      pace_preset: "normal",
      export_options: ["audio", "srt"],
      job_name: "Awaaz sample " + part,
    });
    if (!job.job_id || !job.upload_url || job.voice_cloning !== false)
      throw Error("Invalid job configuration.");
    id = job.job_id;
    console.log("Job created", id);
    await transfer(job.upload_url, file);
    await api("/" + encodeURIComponent(id) + "/start", {});
  }
  const base = "/" + encodeURIComponent(id);
  for (let i = 0; i < 65; i++) {
    await wait(4500);
    const status = (await api(base + "/live-status")).status;
    if (
      status === "failed" ||
      status === "deleted" ||
      status === "partial_failure"
    )
      throw Error("Dubbing failed.");
    if (status !== "completed") continue;
    const results = (await api(base + "/export-status")).exports;
    const ready = (format: string) =>
      results?.find(
        (x) =>
          x.target_language === "ta-IN" &&
          x.status === "completed" &&
          x.export_type === format,
      )?.download_url;
    const audio = ready("audio"),
      srt = ready("srt");
    if (!audio || !srt) continue;
    const bytes = Buffer.from(await (await transfer(audio)).arrayBuffer());
    if (
      bytes.toString("ascii", 0, 4) !== "RIFF" ||
      bytes.toString("ascii", 8, 12) !== "WAVE"
    )
      throw Error("Expected WAV.");
    const captions = await (await transfer(srt)).text();
    await writeFile("public/practice/" + part + "-ta.wav", bytes);
    console.log(captions.slice(0, 300));
    return;
  }
  throw Error("Check the job in Content Studio before retrying.");
}
await run().catch((err) => {
  console.error(
    err instanceof TypeError ? "Network or response error" : err.message,
  );
  process.exitCode = 1;
});
