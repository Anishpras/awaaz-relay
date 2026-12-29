"use client";
import { useEffect, useState, useRef } from "react";
import {
  languageNames,
  languages,
  isLocale,
  scriptTag,
  type Locale,
} from "../lib/languages";
import { type Voice, voices } from "../lib/profile";
import { microphoneError } from "../lib/microphone";
import { capture, translatePhrase, speak } from "./speech";
import s from "./travel.module.css";

type Props = { draft: string; locale: Locale; voice: Voice; stop: () => void };
export function Travel({ draft, locale, voice, stop }: Props) {
  const panel = useRef<HTMLDialogElement>(null);
  const active = useRef<AbortController | null>(null);
  const [from, setFrom] = useState(locale);
  const [to, setTo] = useState<Locale>("en-IN");
  const [source, setSource] = useState("");
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState<"listen" | "translate" | "play" | null>(
    null,
  );
  const [error, setError] = useState("");
  function cancel() {
    active.current?.abort();
    active.current = null;
    setBusy(null);
  }
  useEffect(() => {
    function hide() {
      if (document.hidden) cancel();
    }
    document.addEventListener("visibilitychange", hide);
    return () => {
      active.current?.abort();
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  function reset() {
    cancel();
    setResult("");
    setError("");
  }
  function change(next: string) {
    reset();
    setSource(next);
  }
  function swap() {
    const text = result;
    change(text);
    setFrom(to);
    setTo(from);
  }
  function start(kind: NonNullable<typeof busy>) {
    cancel();
    setError("");
    setBusy(kind);
    const task = new AbortController();
    active.current = task;
    return task.signal;
  }
  async function dictate() {
    const signal = start("listen");
    const timeout = setTimeout(() => {
      cancel();
      setError("No phrase heard. Try again or type instead.");
    }, 25000);
    signal.addEventListener("abort", () => clearTimeout(timeout), {
      once: true,
    });
    try {
      await capture(
        from,
        signal,
        (value) => {
          if (signal.aborted) return;
          const text = [source.trim(), value.trim()].filter(Boolean).join(" ");
          if (text.length > 400) {
            cancel();
            setError("That phrase is too long. Try a shorter sentence.");
            return;
          }
          change(text);
        },
        (message) => {
          if (!signal.aborted) {
            cancel();
            setError(message);
          }
        },
        "native",
      );
    } catch (e) {
      if (!signal.aborted) {
        cancel();
        setError(microphoneError(e));
      }
    }
  }
  async function translate() {
    const signal = start("translate");
    try {
      const text = await translatePhrase(source, from, to, signal);
      if (!signal.aborted) setResult(text);
    } catch {
      if (!signal.aborted)
        setError(
          "Couldn’t translate. Check the source language and try again.",
        );
    } finally {
      if (!signal.aborted) cancel();
    }
  }
  async function play() {
    const signal = start("play");
    try {
      await speak(result, to, signal, voice);
    } catch {
      if (!signal.aborted)
        setError("Couldn’t play audio. Show the translation instead.");
    } finally {
      if (!signal.aborted) cancel();
    }
  }
  function picker(input: boolean) {
    return (
      <label>
        {input ? "From" : "To"}
        <select
          value={input ? from : to}
          onChange={(e) => {
            const v = e.target.value;
            if (!isLocale(v)) return;
            reset();
            if (input) {
              if (v === to) setTo(from);
              setFrom(v);
            } else setTo(v);
          }}
        >
          {Object.keys(languages)
            .filter(isLocale)
            .map((code) => (
              <option
                key={code}
                disabled={!input && code === from}
                value={code}
              >
                {languageNames[code]}
              </option>
            ))}
        </select>
      </label>
    );
  }
  return (
    <>
      <button
        className="agent-link"
        type="button"
        onClick={() => {
          stop();
          change(draft);
          setFrom(locale);
          setTo(locale === "en-IN" ? "hi-IN" : "en-IN");
          panel.current?.showModal();
        }}
      >
        Translate<small>Type or talk</small>
      </button>
      <dialog
        className={s.panel}
        ref={panel}
        aria-label="Translate and speak"
        onClose={() => change("")}
        onCancel={cancel}
      >
        <div className={s.top}>
          <h2>Translate &amp; speak</h2>
          <button
            onClick={() => {
              cancel();
              panel.current?.close();
            }}
          >
            Done
          </button>
        </div>
        <div className={s.pickers}>
          {picker(true)}
          <button
            aria-label="Swap languages"
            onClick={swap}
            disabled={!!source && !result}
            title="Swap languages"
          >
            ⇄
          </button>
          {picker(false)}
        </div>
        <textarea
          aria-label="Phrase to translate"
          maxLength={400}
          rows={3}
          value={source}
          onChange={(e) => change(e.target.value)}
          placeholder={"Type in " + languageNames[from] + " or tap Dictate"}
        />
        <p>
          Dictate sends microphone audio to Sarvam. Ask permission first.
          Translate and Speak send text.
        </p>
        <div className={s.row}>
          {busy === "listen" ? (
            <button onClick={cancel}>Stop mic</button>
          ) : (
            <button disabled={!!busy} onClick={dictate}>
              Dictate
            </button>
          )}
          <button
            className={s.action}
            disabled={!!busy || !source.trim()}
            onClick={translate}
          >
            {busy === "translate" ? "Translating…" : "Translate"}
          </button>
        </div>
        {busy === "listen" && (
          <p role="status">
            Say one phrase, then pause. The microphone stops after the phrase.
          </p>
        )}
        {result && (
          <div className={s.answer}>
            <strong>{languageNames[to]}</strong>
            <div lang={scriptTag(to, false)} aria-live="polite">
              {result}
            </div>
            <p>
              Check the wording before playing. Voice ·{" "}
              {voices[voice].split(" ")[0]}
            </p>
            {busy === "play" ? (
              <button onClick={cancel}>Stop audio</button>
            ) : result.length > 400 ? (
              <p>Shorten the original to play this aloud.</p>
            ) : (
              <button className={s.action} disabled={!!busy} onClick={play}>
                Speak in {languageNames[to]}
              </button>
            )}
            <button
              disabled={!!busy}
              onClick={() => {
                change("");
                setFrom(to);
                setTo(from);
              }}
            >
              Let them reply in {languageNames[to]}
            </button>
          </div>
        )}
        {error && <p role="alert">{error}</p>}
      </dialog>
    </>
  );
}
