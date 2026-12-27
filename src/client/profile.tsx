"use client";
import { useEffect, useRef, useState } from "react";
import { Wave } from "./icons";
import { initial, voices, isVoice } from "../lib/profile";
import { wav } from "../lib/audio";
import { speak } from "./speech";
import { phrases, type Locale } from "../lib/languages";

import {
  SampleError,
  microphoneError,
  validateRecording,
} from "../lib/microphone";
async function record(signal: AbortSignal, tick: (n: number) => void) {
  if (
    !navigator.mediaDevices?.getUserMedia ||
    typeof MediaRecorder === "undefined"
  )
    throw new SampleError(
      "Recording is unavailable here. Open the app in a secure browser or choose a preset voice.",
    );
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  try {
    signal.throwIfAborted();
    const recorder = new MediaRecorder(stream);
    const parts: Blob[] = [];
    await new Promise<void>((resolve, reject) => {
      recorder.ondataavailable = (e) => parts.push(e.data);
      recorder.onstop = () => resolve();
      recorder.onerror = () =>
        reject(
          new SampleError(
            "Recording interrupted. Check your microphone and retry.",
          ),
        );
      recorder.start();
      tick(12);
      const start = performance.now();
      const interval = setInterval(
        () =>
          tick(
            Math.max(0, 12 - Math.floor((performance.now() - start) / 1000)),
          ),
        250,
      );
      const cleanup = () => {
        clearInterval(interval);
        clearTimeout(timer);
        signal.removeEventListener("abort", stop);
      };
      recorder.addEventListener("stop", cleanup, { once: true });
      recorder.addEventListener("error", cleanup, { once: true });
      const stop = () => {
        cleanup();
        if (recorder.state !== "inactive") recorder.stop();
      };
      const timer = setTimeout(stop, 12000);
      signal.addEventListener("abort", stop, { once: true });
    });
    signal.throwIfAborted();
    const context = new OfflineAudioContext(1, 192000, 16000);
    const audio = await context.decodeAudioData(
      await new Blob(parts, { type: recorder.mimeType }).arrayBuffer(),
    );
    const samples = audio.getChannelData(0).slice(0, 192000);
    validateRecording(samples);
    return new Blob([wav(samples)], { type: "audio/wav" });
  } finally {
    stream.getTracks().forEach((t) => t.stop());
  }
}
export function Profile({
  profile,
  first,
  sample,
  locale,
  save,
  close,
}: {
  profile: typeof initial;
  first: boolean;
  sample: Blob | null;
  locale: Locale;
  save: (profile: typeof initial, clip: Blob | null) => void;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const active = useRef<AbortController | null>(null);
  const [draft, set] = useState(profile);
  const [own, setOwn] = useState(!!sample);
  const [remaining, count] = useState(12);
  const heading = useRef<HTMLHeadingElement>(null);
  const [clip, setClip] = useState(sample);
  const [busy, work] = useState("");
  const [error, fail] = useState("");
  const [consent, agree] = useState(!!sample);
  const [verified, verify] = useState(!!sample);
  function stop() {
    active.current?.abort();
    active.current = null;
    work("");
  }
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    heading.current?.focus();
    const hide = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      active.current?.abort();
      dialog.close();
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  async function run(recording: boolean) {
    const c = new AbortController();
    active.current = c;
    fail("");
    work(recording ? "waiting" : "preview");
    try {
      if (recording) {
        const result = await record(c.signal, (n) => {
          if (!c.signal.aborted) {
            work("record");
            count(n);
          }
        });
        if (!c.signal.aborted) {
          setClip(result);
          verify(false);
        }
      } else {
        await speak(
          phrases[locale][2],
          locale,
          AbortSignal.any([c.signal, AbortSignal.timeout(50000)]),
          own && clip ? clip : draft.voice,
        );
        if (own && clip && !c.signal.aborted) verify(true);
      }
    } catch (e) {
      if (!c.signal.aborted)
        fail(
          recording
            ? microphoneError(e)
            : own && clip
              ? "Preview failed. Try again or remove the clip and record 12 seconds of clear speech without long pauses."
              : "Preview unavailable. Check your connection or choose another voice.",
        );
    } finally {
      if (active.current === c) stop();
    }
  }
  function dismiss() {
    stop();
    if (first) save(initial, null);
    else close();
  }
  function switchView(next: boolean) {
    stop();
    fail("");
    setOwn(next);
    requestAnimationFrame(() => {
      heading.current?.focus();
      ref.current?.scrollTo(0, 0);
    });
  }
  const name = voices[draft.voice].split(" ")[0];
  const recording = busy === "record";
  const waiting = busy === "waiting";
  const playing = busy === "preview";
  const commit = () =>
    save({ ...draft, name: draft.name.trim() }, own ? clip : null);
  const personal = (
    <details className="personal">
      <summary>
        Name &amp; gender <span>Optional</span>
      </summary>
      <label>
        First name
        <input
          autoComplete="off"
          maxLength={40}
          placeholder="What should we call you?"
          value={draft.name}
          onChange={(e) => set({ ...draft, name: e.target.value })}
        />
      </label>
      <label>
        Gender
        <select
          value={draft.gender}
          onChange={(e) => set({ ...draft, gender: e.target.value })}
        >
          <option value="">Prefer not to disclose</option>
          <option>Female</option>
          <option>Male</option>
        </select>
      </label>
      <small>
        These details stay in this browser and don’t change your voice.
      </small>
    </details>
  );
  return (
    <dialog
      ref={ref}
      className="input-panel setup"
      aria-labelledby="welcome"
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
    >
      <div className="setup-nav" hidden={waiting || recording}>
        {own ? (
          <button onClick={() => switchView(false)}>← Preset voices</button>
        ) : (
          <span>
            <Wave /> Awaaz Relay
          </span>
        )}
        <button onClick={dismiss}>{first ? "Skip setup" : "Close"}</button>
      </div>
      <h2 id="welcome" tabIndex={-1} ref={heading}>
        {own
          ? clip
            ? "Your voice sample"
            : "Record your voice"
          : "Choose a voice"}
      </h2>
      {!own ? (
        <>
          <p>
            When you tap <strong>Speak</strong>, this voice reads your reply
            aloud. You can change it anytime.
          </p>
          <div className="voice-select">
            <select
              aria-label="Speaking voice"
              value={draft.voice}
              onChange={(e) => {
                stop();
                fail("");
                if (isVoice(e.target.value))
                  set({ ...draft, voice: e.target.value });
              }}
            >
              {Object.entries(voices).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
            <button
              className="hear"
              onClick={() => (playing ? stop() : run(false))}
              aria-label={playing ? "Stop preview" : "Preview voice"}
            >
              <span aria-hidden="true">{playing ? "■" : "▶"}</span>
              {playing ? "Stop" : "Preview"}
            </button>
          </div>
          <button className="own-link" onClick={() => switchView(true)}>
            {clip ? "Return to my recording" : "Record my own voice"}
            <span>{clip ? "" : "12 sec"}　→</span>
          </button>
          {personal}
          {sample && (
            <small>
              Saving a preset removes your personal recording from this tab.
            </small>
          )}
        </>
      ) : clip ? (
        <>
          <p>
            {verified
              ? "Your AI voice is ready for this tab. Reloading clears the sample."
              : "Hear how Sarvam will read your replies before you use this voice."}
          </p>
          <small>
            Each preview and spoken reply sends your sample and text to Sarvam.
            Tell listeners the voice is AI-generated.
          </small>
          {verified && (
            <button onClick={() => (playing ? stop() : run(false))}>
              {playing ? "Stop preview" : "Preview again"}
            </button>
          )}
          <button
            className="discard"
            onClick={() => {
              stop();
              if (sample) {
                save(profile, null);
                return;
              }
              setClip(null);
              agree(false);
              verify(false);
              fail("");
            }}
          >
            Remove my recording
          </button>
          {personal}
        </>
      ) : (
        <>
          {recording || waiting ? (
            <div className="meter" role="status">
              <Wave />
              <strong>
                {waiting ? "Allow microphone access" : "Speak now"}
              </strong>
              {recording && (
                <>
                  <progress max={12} value={12 - remaining} />
                  <span>{remaining} seconds left</span>
                </>
              )}
            </div>
          ) : (
            <p>
              Read this aloud for 12 seconds in a quiet room. Only record
              yourself.
            </p>
          )}
          <blockquote>
            “It’s good to hear your voice. I was just thinking about our last
            conversation. Tell me what you’ve been up to today.”
          </blockquote>
          {!busy && (
            <>
              <small>
                Preview and each spoken reply send the sample and text to
                Sarvam. Reloading clears the sample from this tab.
              </small>
              <label className="permission">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => agree(e.target.checked)}
                />
                I agree to record and clone my own voice with Sarvam.
              </label>
            </>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
      {busy && own && (!clip || !verified) ? (
        <button className="finish" onClick={stop}>
          {playing ? "Stop preview" : "Cancel recording"}
        </button>
      ) : own && !clip ? (
        <button
          className="finish"
          disabled={!consent}
          onClick={() => run(true)}
        >
          {error ? "Try again" : "Start recording"}
        </button>
      ) : own && !verified ? (
        <button className="finish" onClick={() => run(false)}>
          Preview my voice
        </button>
      ) : (
        <button className="finish" disabled={playing} onClick={commit}>
          {own
            ? "Use my voice this session"
            : first
              ? "Continue with " + name
              : "Save changes"}
        </button>
      )}
    </dialog>
  );
}
