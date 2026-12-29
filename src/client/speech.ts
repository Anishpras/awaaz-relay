import type { Voice } from "../lib/profile";
import { wav } from "../lib/audio";
import {
  needsConversion,
  hasNative,
  romanPhrases,
  phrases,
  type Locale,
} from "../lib/languages";

async function request(
  path: "clone" | "script" | "speak" | "listen" | "dictate",
  language: Locale,
  body: string | ArrayBuffer | FormData,
  signal: AbortSignal,
  script = "native",
  speaker?: Voice,
) {
  const response = await fetch("/api/" + path, {
    method: "POST",
    headers: {
      "X-Language": language,
      "X-Script": script,
      ...(speaker ? { "X-Speaker": speaker } : {}),
    },
    signal,
    body,
  });
  const result: unknown = await response.json();
  if (
    !response.ok ||
    !result ||
    typeof result !== "object" ||
    !("value" in result) ||
    typeof result.value !== "string"
  ) {
    throw Error("Speech request failed. Try again or use Show text.");
  }
  return result.value;
}

export async function nativeText(
  text: string,
  language: Locale,
  signal: AbortSignal,
) {
  if (needsConversion(text, language)) {
    const index = romanPhrases[language].findIndex(
      (phrase) => phrase.toLowerCase() === text.toLowerCase(),
    );
    const native =
      phrases[language][index] ??
      (await request("script", language, text, signal));
    if (!hasNative(native, language) || native.length > 400)
      throw new Error("Could not convert reply");
    text = native;
  }
  return text;
}

export async function translatePhrase(
  text: string,
  from: Locale,
  to: Locale,
  signal: AbortSignal,
) {
  const body = await nativeText(text.trim(), from, signal);
  const response = await fetch("/api/translate", {
    method: "POST",
    headers: { "X-Language": from, "X-Target-Language": to },
    body,
    signal,
  });
  const data: unknown = await response.json();
  if (
    !response.ok ||
    !data ||
    typeof data !== "object" ||
    !("value" in data) ||
    typeof data.value !== "string" ||
    !data.value.trim()
  )
    throw Error("Translation unavailable");
  return data.value.trim();
}

export async function speak(
  text: string,
  language: Locale,
  signal: AbortSignal,
  voice: Voice | Blob = "shubh",
) {
  text = await nativeText(text, language, signal);
  let audio: string;
  if (typeof voice === "string")
    audio = await request("speak", language, text, signal, "native", voice);
  else {
    const form = new FormData();
    form.set("text", text);
    form.set("sample", voice, "sample.wav");
    form.set("consent", "own-voice");
    audio = await request("clone", language, form, signal);
  }
  signal.throwIfAborted();
  const playback = new Audio("data:audio/wav;base64," + audio);
  let cancel: () => void = () => {};
  await new Promise<void>((resolve, reject) => {
    cancel = () => {
      playback.pause();
      reject(Error("Speech stopped."));
    };
    signal.addEventListener("abort", cancel, { once: true });
    playback.onended = () => resolve();
    playback.onerror = () => reject(Error("Voice unavailable. Try Show text."));
    playback.play().catch(reject);
  }).finally(() => {
    signal.removeEventListener("abort", cancel);
    playback.onended = null;
    playback.onerror = null;
  });
}

export async function capture(
  language: Locale,
  signal: AbortSignal,
  onCaption: (text: string) => void,
  onError: (message: string) => void,
  dictate?: "native" | "latin",
  onSound?: (audible: boolean) => void,
) {
  const context = new AudioContext({ sampleRate: 16000 });
  let stream: MediaStream | undefined;
  const close = () => {
    stream?.getTracks().forEach((track) => track.stop());
    void context.close();
  };
  signal.addEventListener("abort", close, { once: true });
  await context.resume();
  await context.audioWorklet.addModule("/mic.js");
  signal.throwIfAborted();
  stream = await navigator.mediaDevices.getUserMedia({
    audio: { channelCount: 1, echoCancellation: true },
  });
  if (signal.aborted) {
    stream.getTracks().forEach((track) => track.stop());
    return;
  }
  const track = stream.getAudioTracks()[0];
  if (!track) throw Error("No microphone");
  track.onended = () => onError("Microphone disconnected.");
  const mic = new AudioWorkletNode(context, "phrases", { numberOfOutputs: 0 });
  let queue = Promise.resolve(),
    pending = 0;
  mic.port.onmessage = ({ data }: MessageEvent<Float32Array>) => {
    if (signal.aborted) return;
    if (++pending > 5)
      return onError("Captions fell behind. Start listening again.");
    queue = queue
      .then(async () => {
        if (signal.aborted) return;
        const text = await request(
          dictate ? "dictate" : "listen",
          language,
          wav(data),
          signal,
          dictate,
        );
        if (!signal.aborted && text.trim()) onCaption(text);
        pending--;
      })
      .catch(() => {
        if (!signal.aborted)
          onError("Could not transcribe. Start listening again.");
      });
  };
  const source = context.createMediaStreamSource(stream);
  source.connect(mic);
  if (onSound) {
    const analyser = context.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);
    const frames = new Float32Array(analyser.fftSize);
    let last = 0;
    const timer = setInterval(() => {
      analyser.getFloatTimeDomainData(frames);
      if (frames.some((x) => Math.abs(x) > 0.035)) last = Date.now();
      onSound(Date.now() - last < 500);
    }, 125);
    signal.addEventListener("abort", () => clearInterval(timer), {
      once: true,
    });
  }
}
