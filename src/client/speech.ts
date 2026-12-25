import { wav } from "../lib/audio";
import type { Locale } from "../lib/languages";

async function request(
  path: "speak" | "listen" | "dictate",
  language: Locale,
  body: string | ArrayBuffer,
  signal: AbortSignal,
  script = "native",
) {
  const response = await fetch("/api/" + path, {
    method: "POST",
    headers: { "X-Language": language, "X-Script": script },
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

export async function speak(
  text: string,
  language: Locale,
  voice: SpeechSynthesisVoice | undefined,
  signal: AbortSignal,
) {
  const playback = voice
    ? new SpeechSynthesisUtterance(text)
    : new Audio(
        "data:audio/wav;base64," +
          (await request("speak", language, text, signal)),
      );
  signal.throwIfAborted();
  await new Promise<void>((resolve, reject) => {
    const cancel = () => {
      if (playback instanceof HTMLAudioElement) playback.pause();
      else window.speechSynthesis.cancel();
      reject(Error("Speech stopped. Try Show text."));
    };
    signal.addEventListener("abort", cancel, { once: true });
    const end = () => {
      signal.removeEventListener("abort", cancel);
      resolve();
    };
    playback.onerror = () => reject(Error("Voice unavailable. Try Show text."));
    if (playback instanceof HTMLAudioElement) {
      playback.onended = end;
      playback.play().catch(reject);
    } else if (voice) {
      playback.lang = voice.lang;
      playback.voice = voice;
      playback.onend = end;
      window.speechSynthesis.speak(playback);
    }
  });
}

export async function capture(
  language: Locale,
  signal: AbortSignal,
  onCaption: (text: string) => void,
  onError: (message: string) => void,
  dictate?: "native" | "latin",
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
  context.createMediaStreamSource(stream).connect(mic);
}
