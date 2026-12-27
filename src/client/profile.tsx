"use client";
import { useEffect, useRef, useState } from "react";
import { initial, voices, isVoice } from "../lib/profile";
import { wav } from "../lib/audio";
import { speak } from "./speech";
import { phrases, type Locale } from "../lib/languages";

async function record(signal: AbortSignal) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  try {
    signal.throwIfAborted();
    const recorder = new MediaRecorder(stream);
    const parts: Blob[] = [];
    await new Promise<void>((resolve, reject) => {
      recorder.ondataavailable = (e) => parts.push(e.data);
      recorder.onstop = () => resolve();
      recorder.onerror = reject;
      recorder.start();
      const stop = () => {
        clearTimeout(timer);
        if (recorder.state !== "inactive") recorder.stop();
      };
      const timer = setTimeout(stop, 12000);
      signal.addEventListener("abort", stop, { once: true });
    });
    signal.throwIfAborted();
    const context = new OfflineAudioContext(1, 192000, 16000);
    const audio = await context.decodeAudioData(
      await new Blob(parts).arrayBuffer(),
    );
    const samples = audio.getChannelData(0).slice(0, 192000);
    if (samples.length < 160000 || !samples.some((x) => Math.abs(x) > 0.025))
      throw Error();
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
    work(recording ? "Recording for 12 seconds…" : "Playing preview…");
    try {
      if (recording) {
        const result = await record(c.signal);
        if (!c.signal.aborted) {
          setClip(result);
          verify(false);
        }
      } else {
        await speak(
          phrases[locale][2],
          locale,
          AbortSignal.any([c.signal, AbortSignal.timeout(50000)]),
          clip ?? draft.voice,
        );
        if (clip && !c.signal.aborted) verify(true);
      }
    } catch {
      if (!c.signal.aborted)
        fail(
          recording
            ? "Check microphone access and speak clearly for 12 seconds."
            : clip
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
      <h2 id="welcome">
        {first ? "Welcome to Awaaz Relay" : "Your voice & profile"}
      </h2>
      <p>
        <b>Listen</b> turns nearby speech into captions after a pause. Ask
        permission first. <b>Speak</b> reads your typed reply aloud.
      </p>
      <label>
        First name (optional)
        <input
          autoComplete="off"
          value={draft.name}
          maxLength={40}
          placeholder="What should we call you?"
          onChange={(e) => set({ ...draft, name: e.target.value })}
        />
      </label>
      <label>
        Gender (optional)
        <select
          value={draft.gender}
          onChange={(e) => set({ ...draft, gender: e.target.value })}
        >
          <option value="">Prefer not to disclose</option>
          <option>Female</option>
          <option>Male</option>
        </select>
      </label>
      <label>
        Speaking voice
        <select
          disabled={!!busy || !!clip}
          value={draft.voice}
          onChange={(e) => {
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
      </label>
      <small>
        Name, gender and preset stay in this browser. Choose any voice. Change
        it anytime under Voice.
      </small>
      <details open={!!clip || undefined}>
        <summary>Use my own voice · Beta</summary>
        <p>
          Record only yourself in a quiet room. Speak naturally for 12 seconds.
          Preview and each spoken reply send the clip and text to Sarvam for AI
          voice cloning. Tell listeners it’s generated. Reload to clear the clip
          from this tab.
        </p>
        {clip ? (
          <button
            disabled={!!busy}
            onClick={() => {
              setClip(null);
              agree(false);
              verify(false);
              if (sample) save(profile, null);
            }}
          >
            Remove my recording
          </button>
        ) : (
          <>
            <label>
              <input
                type="checkbox"
                disabled={!!busy}
                checked={consent}
                onChange={(e) => agree(e.target.checked)}
              />{" "}
              This is my voice and I consent to recording and cloning it with
              Sarvam.
            </label>
            <button disabled={!consent || !!busy} onClick={() => run(true)}>
              Record my voice
            </button>
          </>
        )}
      </details>
      {error && <small role="alert">{error}</small>}
      {busy ? (
        <button onClick={stop}>{busy} Stop</button>
      ) : (
        <button onClick={() => run(false)}>
          {clip ? "Preview my clone" : "Preview voice"}
        </button>
      )}
      <button
        className="finish"
        disabled={!!busy || (!!clip && !verified)}
        onClick={() => save({ ...draft, name: draft.name.trim() }, clip)}
      >
        {clip
          ? "Use my voice this session"
          : first
            ? "Get started"
            : "Save changes"}
      </button>
      <button onClick={dismiss}>{first ? "Skip setup" : "Cancel"}</button>
    </dialog>
  );
}
