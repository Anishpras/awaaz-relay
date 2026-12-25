import { isLocale } from "../lib/languages";

type Operation = "listen" | "speak";
type Transport = (
  url: string,
  options: {
    method: "POST";
    headers: Record<string, string>;
    body: string | FormData;
    signal: AbortSignal;
  },
) => Promise<Response>;
const fail = (status: number, error: string) =>
  Response.json({ error }, { status });

export function configuredKey(request: Request) {
  const host = request.headers.get("host");
  if (
    !host ||
    !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ||
    process.env.VERCEL
  )
    return;
  return process.env.SARVAM_API_KEY;
}

async function readBody(request: Request, max: number) {
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array(0);
  const bytes = new Uint8Array(max);
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) return bytes.slice(0, length);
    if (length + value.length > max) {
      await reader.cancel();
      return;
    }
    bytes.set(value, length);
    length += value.length;
  }
}

export async function relay(
  request: Request,
  operation: Operation,
  key = configuredKey(request),
  send: Transport = fetch,
) {
  const host = request.headers.get("host");
  if (!host || request.headers.get("origin") !== "http://" + host)
    return fail(403, "Invalid origin.");
  if (!key) return fail(503, "Voice server unavailable.");
  const language_code = request.headers.get("x-language");
  if (!isLocale(language_code)) return fail(400, "Unsupported language.");
  const listen = operation === "listen";
  try {
    const data = await readBody(request, listen ? 270000 : 2000);
    if (!data) return fail(413, "Request too large.");
    const headers: Record<string, string> = { "api-subscription-key": key };
    let body: FormData | string;
    if (listen) {
      const ascii = new TextDecoder();
      if (
        data.length <= 44 ||
        ascii.decode(data.slice(0, 4)) !== "RIFF" ||
        ascii.decode(data.slice(8, 12)) !== "WAVE"
      )
        return fail(400, "Expected WAV audio.");
      body = new FormData();
      body.set("file", new Blob([data], { type: "audio/wav" }), "phrase.wav");
      body.set("language_code", language_code);
      body.set("model", "saaras:v4");
      body.set("mode", "transcribe");
    } else {
      const text = new TextDecoder().decode(data).trim();
      if (!text || text.length > 400)
        return fail(400, "Enter 1 to 400 characters.");
      headers["Content-Type"] = "application/json";
      body = JSON.stringify({
        model: "bulbul:v3",
        speaker: "shubh",
        language_code,
        text,
      });
    }
    const response = await send(
      "https://api.sarvam.ai/" + (listen ? "speech-to-text" : "text-to-speech"),
      {
        method: "POST",
        headers,
        body,
        signal: AbortSignal.any([request.signal, AbortSignal.timeout(15000)]),
      },
    );
    if (!response.ok)
      return fail(
        502,
        "Sarvam returned " +
          response.status +
          ". Check the server configuration.",
      );
    const result: unknown = await response.json();
    if (!result || typeof result !== "object") throw Error();
    const value: unknown = listen
      ? "transcript" in result && result.transcript
      : "audios" in result && Array.isArray(result.audios) && result.audios[0];
    if (typeof value !== "string" || (!listen && !value)) throw Error();
    return Response.json(
      { value },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return fail(502, "Could not reach Sarvam or read its response. Try again.");
  }
}
