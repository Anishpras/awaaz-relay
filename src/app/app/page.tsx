"use client";
import { useState, useEffect, useRef } from "react";
import { Practice } from "../../client/practice";
import { CaptionTools } from "../../client/caption-tools";
import { Wave, Conversation, Microphone } from "../../client/icons";
import { speak, capture } from "../../client/speech";
import { deviceVoice } from "../../lib/audio";
import { InputTools } from "../../client/input-tools";
import {
  hinglish,
  languages,
  phrases,
  isLocale,
  type Locale,
} from "../../lib/languages";

type Line = {
  text: string;
  mine: boolean;
  locale: Locale;
  sample?: boolean;
  note?: boolean;
};
export default function Home() {
  const [practice, setPractice] = useState(false);
  const [locale, setLocale] = useState<Locale>("hi-IN");
  const card = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<Line | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [large, setLarge] = useState(false);
  const [available, setAvailable] = useState(false);
  const [deviceOnly, setDeviceOnly] = useState(false);
  const ready = available && !deviceOnly;
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [log, setLog] = useState<Line[]>([]);
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"idle" | "listening" | "speaking">("idle");
  const active = useRef<AbortController | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const thread = useRef<HTMLElement>(null);
  const voice = deviceVoice(voices, locale);
  const speaking = mode === "speaking",
    listening = mode === "listening";
  const sample = !!log[0]?.sample;
  const [roman, setRoman] = useState(true);
  const latin = locale === "hi-IN" && roman;
  const items = latin ? hinglish : phrases[locale];
  const canPractice = (locale === "hi-IN" || locale === "ta-IN") && !reply;
  const empty = !reply.trim();
  function stop() {
    active.current?.abort();
    active.current = null;
    setMode("idle");
  }
  useEffect(() => {
    const synth = window.speechSynthesis;
    const refresh = () => setVoices(synth?.getVoices() ?? []);
    refresh();
    synth?.addEventListener("voiceschanged", refresh);
    const abort = new AbortController();

    fetch("/api/status", { signal: abort.signal, cache: "no-store" })
      .then((r) => r.json())
      .then((result) => {
        if (!abort.signal.aborted) setAvailable(result?.ready === true);
      })
      .catch(() => {});
    const hide = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", stop);
    return () => {
      abort.abort();
      active.current?.abort();
      synth?.removeEventListener("voiceschanged", refresh);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", stop);
    };
  }, []);
  useEffect(() => {
    if (thread.current)
      thread.current.scrollTop = practice ? 0 : thread.current.scrollHeight;
  }, [log, large, practice]);
  function append(text: string, mine: boolean, note = false) {
    setPractice(false);
    setLog((previous) => [
      ...(previous[0]?.sample ? [] : previous),
      { text, mine, locale, note },
    ]);
  }
  function show() {
    if (empty || speaking) return;
    setError("");
    append(reply.trim(), true);
    setReply("");
    input.current?.focus();
  }
  async function listen() {
    if (listening) return stop();
    if (!ready || speaking) return;
    const controller = new AbortController();
    active.current = controller;
    if (sample) setLog([]);
    setError("");
    setMode("listening");
    const fail = (message: string) => {
      if (controller.signal.aborted) return;
      stop();
      setError(message);
    };
    try {
      await capture(
        locale,
        controller.signal,
        (text) => append(text, false),
        fail,
      );
    } catch {
      fail("Microphone unavailable. Check permissions or use Show text.");
    }
  }
  async function play() {
    if (speaking || empty || (!ready && !voice)) return;
    stop();
    const controller = new AbortController();
    active.current = controller;
    setMode("speaking");
    setError("");
    try {
      await speak(
        reply.trim(),
        locale,
        ready ? undefined : voice,
        AbortSignal.any([controller.signal, AbortSignal.timeout(90000)]),
      );
      if (!controller.signal.aborted) {
        append(reply.trim(), true);
        setReply("");
      }
    } catch {
      if (!controller.signal.aborted)
        setError("Voice unavailable. Try Show text.");
    } finally {
      if (active.current === controller) {
        active.current = null;
        setMode("idle");
        input.current?.focus();
      }
    }
  }
  const status = practice
    ? "Choose a language and play the clips. Exit to start your own conversation."
    : error ||
      (speaking
        ? "Speaking…"
        : listening
          ? "Listening…"
          : sample
            ? "Sample conversation"
            : ready
              ? "Sarvam live · Microphone off"
              : voice
                ? "Device voice · " + voice.name
                : "No local voice for this language · Use Show text");
  return (
    <>
      <header>
        <a className="brand" href="/">
          <Wave />
          Awaaz Relay
        </a>
        <button
          id="size"
          aria-label="Larger captions"
          aria-pressed={large}
          onClick={() => setLarge(!large)}
        >
          Aa
        </button>
        <select
          id="lang"
          aria-label="Conversation language"
          value={locale}
          disabled={mode !== "idle"}
          onChange={(e) => {
            const code = e.target.value;
            if (isLocale(code)) {
              setPractice(false);
              setLocale(code);
              setError("");
              if (sample) setLog([]);
            }
          }}
        >
          {Object.entries(languages).map(([code, label]) => (
            <option key={code} value={code}>
              {label}
            </option>
          ))}
        </select>
      </header>
      <main data-practice={practice} className={large ? "large" : ""}>
        <div className="toolbar">
          <h1>Call Family More</h1>
          <button
            id="clear"
            disabled={
              speaking ||
              (!practice && !log.length && !reply && !listening && !error)
            }
            onClick={() => {
              stop();
              setPractice(false);
              setReply("");
              setLog([]);
              setError("");
            }}
          >
            {practice ? "Exit demo" : "Clear"}
          </button>
        </div>
        <section ref={thread} id="thread" aria-label="Conversation">
          {practice && (
            <Practice
              initial={
                locale === "ta-IN" ? "ta-IN" : latin ? "hi-Latn" : "hi-IN"
              }
              onDraft={(draft, script, prompt) => {
                setLog([
                  {
                    text: prompt,
                    mine: false,
                    sample: true,
                    locale: script === "hi-Latn" ? "hi-IN" : script,
                  },
                ]);
                setLocale(script === "hi-Latn" ? "hi-IN" : script);
                setRoman(script === "hi-Latn");
                setPractice(false);
                setReply(draft);
                setError("");
                requestAnimationFrame(() => input.current?.focus());
              }}
            />
          )}
          {!practice && !log.length && (
            <div id="intro">
              <Conversation />
              <h2>“Will you come home tomorrow?”</h2>
              <p>
                {ready
                  ? "Set this beside a family speakerphone call or use it face to face. Read captions, then type a reply to speak aloud."
                  : canPractice
                    ? "Can’t speak today? Try Papa’s recorded question. Type a reply and play it beside a speakerphone."
                    : "Type your reply and play it beside a speakerphone, or show it as large text."}
              </p>
              <button
                id="demo"
                disabled={mode !== "idle"}
                onClick={() => {
                  setError("");
                  if (canPractice) {
                    setPractice(true);
                    return;
                  }
                  setLog([
                    {
                      text: phrases[locale][4],
                      mine: false,
                      sample: true,
                      locale,
                    },
                    { text: items[5], mine: true, sample: true, locale },
                  ]);
                }}
              >
                {canPractice
                  ? "Try the family call · Hindi or Tamil"
                  : "Try a sample conversation"}
              </button>
              <a
                className="walkthrough"
                href="/checkpoint-2.mp4"
                target="_blank"
                rel="noreferrer"
              >
                See Saaras and Bulbul · 15s
              </a>
              <a
                className="walkthrough"
                href="/demo#film"
                target="_blank"
                rel="noreferrer"
              >
                Watch Chai for Two · 1:56
              </a>
            </div>
          )}
          <div id="log" role="log" aria-live="polite">
            {log.map((line, index) => (
              <article
                key={index}
                lang={line.locale === "od-IN" ? "or-IN" : line.locale}
                className={line.mine ? "mine" : ""}
              >
                <small lang="en">
                  {line.sample ? "Sample · " : ""}
                  {line.mine
                    ? "You"
                    : line.note
                      ? "Family note"
                      : line.sample && log.length === 1
                        ? "Papa"
                        : "In the room"}
                </small>
                {line.text}
                {line.mine && (
                  <button
                    type="button"
                    className="card-open"
                    lang="en"
                    onClick={() => {
                      stop();
                      setSelected(line);
                      setFlipped(false);
                      card.current?.showModal();
                    }}
                  >
                    Show just this reply
                  </button>
                )}
                {ready && !line.mine && line.text.length <= 400 && (
                  <CaptionTools
                    key={line.locale + line.text}
                    locale={line.locale}
                    text={line.text}
                    canInsert={!reply && !speaking && line.locale === locale}
                    onInsert={(draft) => {
                      setReply(draft);
                      setError("");
                      input.current?.focus();
                    }}
                  />
                )}
              </article>
            ))}
          </div>
        </section>
        <div id="status" role="status">
          {status}
        </div>
        <div className="input-tools">
          {available && (
            <button
              type="button"
              disabled={mode !== "idle"}
              onClick={() => {
                setDeviceOnly(!deviceOnly);
                setError("");
              }}
            >
              {ready ? "Use device voice" : "Use Sarvam"}
            </button>
          )}
          {locale === "hi-IN" && (
            <div
              className="scripts"
              role="group"
              aria-label="Quick reply script"
            >
              <button
                type="button"
                aria-pressed={latin}
                onClick={() => setRoman(true)}
              >
                Hinglish
              </button>
              <button
                type="button"
                aria-pressed={!latin}
                onClick={() => setRoman(false)}
              >
                हिन्दी
              </button>
            </div>
          )}
          {ready && (
            <InputTools
              locale={locale}
              latin={latin}
              reply={reply}
              disabled={mode !== "idle"}
              onNote={(text) => append(text, false, true)}
              onDraft={(text) => {
                setReply(text);
                setError("");
                requestAnimationFrame(() => input.current?.focus());
              }}
            />
          )}
        </div>
        <div id="phrases" aria-label="Quick replies">
          {items.slice(0, 4).map((text) => (
            <button
              key={text}
              lang={latin ? "hi-Latn" : locale === "od-IN" ? "or-IN" : locale}
              disabled={speaking}
              onClick={() => {
                const el = input.current;
                if (!el) return;
                const pos = el.selectionStart;
                const next =
                  reply.slice(0, pos) + text + reply.slice(el.selectionEnd);
                if (next.length > 400)
                  return setError("Replies can contain up to 400 characters.");
                setError("");
                setPractice(false);
                setReply(next);
                el.focus();
                requestAnimationFrame(() =>
                  el.setSelectionRange(pos + text.length, pos + text.length),
                );
              }}
            >
              {text}
            </button>
          ))}
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void play();
          }}
        >
          <textarea
            id="reply"
            ref={input}
            lang={latin ? "hi-Latn" : locale === "od-IN" ? "or-IN" : locale}
            rows={2}
            maxLength={400}
            placeholder={
              latin
                ? "Kal milte hain…"
                : locale === "hi-IN"
                  ? "कल मिलते हैं…"
                  : "Type your reply…"
            }
            aria-label="Your reply"
            readOnly={speaking}
            value={reply}
            onChange={(event) => {
              setPractice(false);
              setReply(event.target.value);
              setError("");
            }}
          />
          <div className="actions">
            <button
              id="listen"
              type="button"
              hidden={!ready}
              disabled={speaking}
              aria-pressed={listening}
              onClick={listen}
            >
              <Microphone />
              {listening ? "Stop" : "Listen"}
            </button>
            <button
              id="show"
              type="button"
              disabled={speaking || empty}
              onClick={show}
            >
              Show text
            </button>
            {speaking ? (
              <button type="button" id="speak" onClick={stop}>
                Stop
              </button>
            ) : (
              <button
                id="speak"
                type="submit"
                disabled={empty || (!ready && !voice)}
              >
                Speak
              </button>
            )}
          </div>
        </form>
        <footer>
          {ready
            ? "Sarvam live · Ask permission before listening. Speech, notes and writing tools send selected content to Sarvam."
            : "Device mode · Speak uses installed voices. Show text stays in this tab."}
        </footer>
      </main>
      <dialog
        ref={card}
        aria-label="Single reply"
        onClose={() => setSelected(null)}
      >
        <div className="card-controls">
          <button
            type="button"
            aria-pressed={flipped}
            onClick={() => setFlipped(!flipped)}
          >
            Rotate 180°
          </button>
          <button type="button" onClick={() => card.current?.close()}>
            Back to chat
          </button>
        </div>
        <div className="card-body" data-flipped={flipped}>
          <div lang={selected?.locale === "od-IN" ? "or-IN" : selected?.locale}>
            {selected?.text}
          </div>
        </div>
      </dialog>
    </>
  );
}
