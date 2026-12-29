"use client";
import { microphoneError } from "../../lib/microphone";
import { useState, useEffect, useRef } from "react";
import { Travel } from "../../client/travel";
import { QuickReplies } from "../../client/quick-replies";
import { insertReply } from "../../lib/quick-replies";
import { Profile } from "../../client/profile";
import { initial, readProfile, profileKey, voices } from "../../lib/profile";
import { Visit } from "../../client/visit";
import { Install } from "../../client/install";
import { preferenceKey, readPreferences } from "../../lib/preferences";
import { VoicePractice, type VoiceConfig } from "../../client/voice-practice";
import { Practice } from "../../client/practice";
import { CaptionTools } from "../../client/caption-tools";
import { Wave, Conversation, Microphone } from "../../client/icons";
import { speak, capture } from "../../client/speech";
import { InputTools } from "../../client/input-tools";
import {
  romanPhrases,
  romanNames,
  scriptTag,
  languageNames,
  needsConversion,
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
  const [visitDisplay, setVisitDisplay] = useState(false);
  const [offline, setOffline] = useState(false);
  const [profile, setProfile] = useState(initial);
  const [sampleVoice, setSampleVoice] = useState<Blob | null>(null);
  const [setup, setSetup] = useState<"first" | "edit" | null>(null);
  function saveProfile(next: typeof initial, clip: Blob | null) {
    setProfile(next);
    setSampleVoice(clip);
    setSetup(null);
    try {
      localStorage.setItem(profileKey, JSON.stringify(next));
    } catch {
      setError("Profile is temporary because browser storage is unavailable.");
    }
  }
  const [loaded, setLoaded] = useState(false);
  const [practice, setPractice] = useState(false);
  const [locale, setLocale] = useState<Locale>("hi-IN");
  const help = useRef<HTMLDialogElement>(null);
  const card = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<Line | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [voiceConfig, setVoiceConfig] = useState<VoiceConfig | null>(null);
  const [familyAgent, setFamilyAgent] = useState(false);
  const [reach, setReach] = useState(false);
  const [sound, setSound] = useState(false);
  const [large, setLarge] = useState(false);
  const [ready, setReady] = useState<boolean | null>(null);
  const [log, setLog] = useState<Line[]>([]);
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const [micReady, setMicReady] = useState(false);
  const [mode, setMode] = useState<"idle" | "listening" | "speaking">("idle");
  const active = useRef<AbortController | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const thread = useRef<HTMLElement>(null);
  const speaking = mode === "speaking",
    listening = mode === "listening";
  const sample = !!log[0]?.sample;
  const [roman, setRoman] = useState(true);
  const latin = locale !== "en-IN" && roman;
  const items = latin ? romanPhrases[locale] : phrases[locale];
  const canPractice =
    (locale === "hi-IN" || locale === "ta-IN" || locale === "en-IN") && !reply;
  const empty = !reply.trim();
  function stop() {
    active.current?.abort();
    active.current = null;
    setMode("idle");
  }
  useEffect(() => {
    try {
      setReach(localStorage.getItem("awaaz.reach.v1") === "true");
      const saved = readPreferences(localStorage.getItem(preferenceKey));
      if (saved) {
        setLocale(saved.locale);
        setLarge(saved.large);
        setRoman(saved.roman);
      }
    } catch {
      /* Storage may be blocked. */
    }
    let savedProfile = null;
    try {
      savedProfile = readProfile(localStorage.getItem(profileKey));
    } catch {}
    if (savedProfile) setProfile(savedProfile);
    else if (location.hash !== "#visit") setSetup("first");
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem("awaaz.reach.v1", String(reach));
      localStorage.setItem(
        preferenceKey,
        JSON.stringify({ locale, roman, large }),
      );
    } catch {
      /* Preferences are optional. */
    }
  }, [loaded, locale, roman, large, reach]);
  useEffect(() => {
    let retry: ReturnType<typeof setTimeout> | undefined;
    let abort = new AbortController();
    const refresh = () => {
      clearTimeout(retry);
      abort.abort();
      abort = new AbortController();
      const signal = abort.signal;
      if (!navigator.onLine) {
        stop();
        setOffline(true);
        setReady(false);
        setPractice(false);
        setError("");
        return;
      }

      fetch("/api/status", {
        signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
        cache: "no-store",
      })
        .then((r) => r.json())
        .then((result) => {
          if (!signal.aborted) {
            setOffline(false);
            setVoiceConfig(result?.voicePractice ?? null);
            setFamilyAgent(result?.familyAgent === true);
            setReady(result?.ready === true);
          }
        })
        .catch(() => {
          if (!signal.aborted) {
            setReady(false);
            setOffline(true);
            retry = setTimeout(refresh, 15000);
          }
        });
    };
    refresh();
    window.addEventListener("online", refresh);
    window.addEventListener("offline", refresh);
    const hide = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", stop);
    return () => {
      abort.abort();
      clearTimeout(retry);
      window.removeEventListener("online", refresh);
      window.removeEventListener("offline", refresh);
      active.current?.abort();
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
  function displayReply(line: Line) {
    stop();
    setSelected(line);
    setFlipped(false);
    card.current?.showModal();
  }
  function show() {
    if (empty || speaking) return;
    setError("");
    displayReply({ text: reply.trim(), mine: true, locale });
    append(reply.trim(), true);
    setReply("");
  }
  async function listen() {
    if (listening) return stop();
    if (!ready || speaking) return;
    const controller = new AbortController();
    active.current = controller;
    if (sample) setLog([]);
    setError("");
    setSound(false);
    setMicReady(false);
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
        undefined,
        setSound,
      );
      if (!controller.signal.aborted) setMicReady(true);
    } catch (e) {
      fail(microphoneError(e));
    }
  }
  async function play() {
    if (speaking || empty || !ready) return;
    stop();
    const controller = new AbortController();
    active.current = controller;
    setMode("speaking");
    setError("");
    try {
      await speak(
        reply.trim(),
        locale,
        AbortSignal.any([controller.signal, AbortSignal.timeout(90000)]),
        sampleVoice ?? profile.voice,
      );
      if (!controller.signal.aborted) {
        append(reply.trim(), true);
        setReply("");
      }
    } catch {
      if (!controller.signal.aborted)
        setError(
          sampleVoice
            ? "Clone unavailable. Tap Voice to remove the recording and choose a preset, or use Show text."
            : "Voice unavailable. Try Show text.",
        );
    } finally {
      if (active.current === controller) {
        active.current = null;
        setMode("idle");
        input.current?.focus();
      }
    }
  }
  const status = offline
    ? "Offline · Text and visit notes"
    : practice
      ? "Choose a language and play the clips. Exit to start your own conversation."
      : error ||
        (speaking
          ? "Speaking…"
          : listening
            ? micReady
              ? "Listening…"
              : "Starting microphone…"
            : sample
              ? "Sample conversation"
              : ready
                ? "Microphone off"
                : ready === null
                  ? "Connecting to Sarvam…"
                  : "Sarvam unavailable · You can still use Show text");
  const openFamily = useRef<() => void>(null);
  const toolbar = (
    <>
      <div className="toolbar" key="conversation-tools">
        <button
          id="listen"
          title={
            listening
              ? "Stop the microphone"
              : "Caption nearby speech with the microphone"
          }
          type="button"
          hidden={!ready || practice}
          disabled={speaking}
          aria-pressed={listening}
          onClick={listen}
        >
          <Microphone />
          {listening ? "Stop listening" : "Listen for captions"}
        </button>
        <Visit
          openFamily={openFamily}
          familyAgent={!!ready && familyAgent}
          onOpen={() => {
            stop();
            setPractice(false);
          }}
          onShow={(text) => {
            setVisitDisplay(true);
            displayReply({ text, mine: true, locale });
          }}
        />

        <button
          type="button"
          className="help-open"
          onClick={() => {
            stop();
            help.current?.showModal();
          }}
        >
          Help
        </button>
      </div>
      {ready && !practice && (
        <div className="agent-tools" role="group" aria-label="Sarvam tools">
          <Travel
            draft={reply}
            locale={locale}
            voice={profile.voice}
            stop={stop}
          />
          {voiceConfig && (
            <VoicePractice direct config={voiceConfig} pause={stop} />
          )}
          {familyAgent && (
            <button
              type="button"
              className="agent-link"
              onClick={() => openFamily.current?.()}
            >
              Cowork<small>Edit family update</small>
            </button>
          )}
        </div>
      )}
    </>
  );
  return (
    <>
      {setup && (
        <Profile
          first={setup === "first"}
          profile={profile}
          sample={sampleVoice}
          locale={locale}
          close={() => setSetup(null)}
          save={saveProfile}
        />
      )}
      <header>
        <a className="brand" href={offline ? undefined : "/"}>
          <Wave />
          Awaaz Relay
        </a>
        <button
          id="size"
          aria-label="Larger captions and replies"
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
      <main
        data-reach={reach}
        data-practice={practice}
        className={large ? "large" : ""}
      >
        <h1 className="sr-only">Conversation</h1>
        {!reach && toolbar}
        <section ref={thread} id="thread" aria-label="Conversation">
          {practice && (
            <Practice
              voiceConfig={ready ? voiceConfig : null}
              initial={
                locale === "en-IN"
                  ? "en-IN"
                  : locale === "ta-IN"
                    ? latin
                      ? "ta-Latn"
                      : "ta-IN"
                    : latin
                      ? "hi-Latn"
                      : "hi-IN"
              }
              onDraft={(draft, script, prompt) => {
                const nextLocale =
                  script === "ta-Latn"
                    ? "ta-IN"
                    : script === "hi-Latn"
                      ? "hi-IN"
                      : script;
                setLog([
                  {
                    text: prompt,
                    mine: false,
                    sample: true,
                    locale: nextLocale,
                  },
                ]);
                setLocale(nextLocale);
                setRoman(script.endsWith("-Latn"));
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
              <h2>
                {listening
                  ? micReady
                    ? "Listening…"
                    : "Starting microphone…"
                  : reply
                    ? "Ready to reply?"
                    : profile.name
                      ? "Hi, " + profile.name
                      : "Start a conversation"}
              </h2>
              <p>
                {listening
                  ? micReady
                    ? "Ask the other person to speak, then pause. Their words will appear here."
                    : "Allow microphone access when your browser asks."
                  : reply
                    ? ready && needsConversion(reply, locale)
                      ? "Speak reads your words in " +
                        languageNames[locale] +
                        ". Use Convert to check the spelling first."
                      : "Show text fills the screen with just your reply."
                    : ready
                      ? "Ask first, then tap Listen for captions. Type a reply below to speak or show it. For calls, put a second phone on speaker."
                      : "Type a reply to play it aloud or show it in large text."}
              </p>
              {!reply && !listening && !offline && (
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
                  {canPractice ? "Try a practice call" : "Try a sample chat"}
                </button>
              )}
            </div>
          )}
          <div id="log" role="log" aria-live="polite">
            {log.map((line, index) => (
              <article
                key={index}
                lang={scriptTag(
                  line.locale,
                  needsConversion(line.text, line.locale),
                )}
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
                    onClick={() => displayReply(line)}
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
        <div className="voice-row" data-error={!!error}>
          <div id="status" role="status">
            {listening && micReady && (
              <span
                aria-hidden="true"
                className="mic-indicator"
                data-sound={sound}
              >
                {sound ? "Sound detected" : "Mic on"} ·{" "}
              </span>
            )}
            {status}
          </div>
          <button
            id="clear"
            disabled={speaking}
            hidden={listening || (!practice && !log.length && !reply && !error)}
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
          <button
            hidden={practice}
            className="pick"
            onClick={() => {
              stop();
              setSetup("edit");
            }}
          >
            Voice · {sampleVoice ? "Mine" : voices[profile.voice].split(" ")[0]}
          </button>
        </div>
        <div className="input-tools">
          {locale !== "en-IN" && empty && (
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
                {romanNames[locale]}
              </button>
              <button
                type="button"
                aria-pressed={!latin}
                onClick={() => setRoman(false)}
              >
                {languages[locale]}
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
        <QuickReplies
          key={locale}
          locale={locale}
          items={items}
          lang={scriptTag(locale, latin)}
          draft={reply}
          disabled={speaking}
          onOpen={stop}
          insert={(text) => {
            const el = input.current;
            if (!el) return;
            const result = insertReply(
              reply,
              text,
              el.selectionStart,
              el.selectionEnd,
            );
            if (!result)
              return setError("Replies can contain up to 400 characters.");
            setError("");
            setPractice(false);
            setReply(result.next);
            requestAnimationFrame(() => {
              el.focus();
              el.setSelectionRange(result.cursor, result.cursor);
            });
          }}
        />
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void play();
          }}
        >
          <textarea
            id="reply"
            ref={input}
            lang={scriptTag(locale, latin)}
            rows={2}
            maxLength={400}
            placeholder={
              latin
                ? locale === "hi-IN"
                  ? "Type in Hinglish · Kal milte hain…"
                  : locale === "ta-IN"
                    ? "Tanglish · Naalai sandhippom…"
                    : "Type " + languageNames[locale] + " in English letters…"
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
                hidden={!ready}
                disabled={empty || !ready}
              >
                Speak
              </button>
            )}
          </div>
        </form>
        {reach && toolbar}
        <footer>
          {ready
            ? "Voice, photo and writing tools send content to Sarvam."
            : "Show text keeps your reply in this tab."}
        </footer>
      </main>
      <dialog
        className="input-panel guide"
        ref={help}
        aria-label="How to use Awaaz Relay"
      >
        <h2>How to use Awaaz Relay</h2>
        <fieldset className="comfort">
          <legend>Reading &amp; reach</legend>
          <label>
            <input
              type="checkbox"
              checked={reach}
              onChange={(e) => setReach(e.target.checked)}
            />
            One-handed layout
          </label>
          <small>
            Move Listen, Visit notes and Help below the reply buttons.
          </small>
          <label>
            <input
              type="checkbox"
              checked={large}
              onChange={(e) => setLarge(e.target.checked)}
            />
            Larger captions and replies
          </label>
        </fieldset>
        <p>
          <strong>My replies.</strong> Save a phrase in the current language.
          Tap it to add it to your draft, then choose Speak or Show text. Unpin
          hides a shortcut. Delete removes it from this browser.
        </p>
        {!offline && <Install />}
        <p>
          <strong>Voice.</strong> Choose a preset and preview it. To delete a
          personal sample, open Voice and tap Remove my recording or reload.{" "}
          <a href="/demo#tour" target="_blank" rel="noreferrer">
            Watch the feature guides
          </a>
        </p>
        <p>
          <strong>Offline.</strong> Choose a phrase or type a reply and tap Show
          text. Your profile, language, script and caption size are saved on
          this device. Messages aren’t saved.
        </p>
        <p>
          <strong>Visit notes.</strong> Write down a conversation and prepare
          separate messages for family and your care team. The chat’s Clear
          button does not erase visit notes.
        </p>
        <p>
          <strong>Hear the other person.</strong> Put the call on speaker on a
          second device. With permission, tap Listen for captions. Tap Stop when
          they finish.
        </p>
        <p>
          <strong>Write your answer.</strong> Pick a phrase or type one. Choose
          your language. Type in its script or use English letters, like “Naalai
          sandhippom” for Tamil. Speak converts Roman letters automatically. Use
          Convert first to check the spelling. Dictate lets you speak a draft
          instead.
        </p>
        <p>
          <strong>Share one reply.</strong> Speak reads it aloud. Show text
          displays only your words. Rotate the screen for someone across the
          table.
        </p>
        <p>
          <strong>Privacy.</strong> Speak sends your words to Sarvam. Show text
          displays your reply without sending it to Sarvam.
        </p>
        <a href="/checkpoint-2.mp4" target="_blank" rel="noreferrer">
          See a working example · 15s
        </a>
        <a href="/demo#film" target="_blank" rel="noreferrer">
          Watch Chai for Two · 1:56
        </a>
        <button
          className="use-text"
          type="button"
          onClick={() => help.current?.close()}
        >
          Back to conversation
        </button>
      </dialog>
      <dialog
        ref={card}
        aria-label="Single reply"
        onClose={() => {
          setSelected(null);
          setVisitDisplay(false);
        }}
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
            {visitDisplay ? "Back to notes" : "Back to chat"}
          </button>
        </div>
        <div className="card-body" data-flipped={flipped}>
          <div
            lang={
              selected
                ? scriptTag(
                    selected.locale,
                    needsConversion(selected.text, selected.locale),
                  )
                : undefined
            }
          >
            {selected?.text}
          </div>
        </div>
      </dialog>
    </>
  );
}
