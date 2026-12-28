"use client";
import { FamilyDraft } from "./family-draft";
import {
  type Ref,
  useImperativeHandle,
  useEffect,
  useRef,
  useState,
} from "react";

type Clip = { url: string; label: string };
const fields = [
  [
    "What the care team said",
    "Write down what you heard. Mark anything you need to confirm.",
  ],
  [
    "What I want to tell the care team",
    "How I feel, what changed, or a question I need answered…",
  ],
  ["My family update", "Write only what you’re comfortable showing family."],
] as const;

export function Visit({
  familyAgent = false,
  openFamily,
  onOpen,
  onShow,
}: {
  familyAgent?: boolean;
  openFamily: Ref<() => void>;
  onOpen: () => void;
  onShow: (text: string) => void;
}) {
  const opener = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  const [notes, setNotes] = useState(["", "", ""]);
  const [originalFamily, setOriginalFamily] = useState("");
  const [clips, setClips] = useState<Clip[]>([]);
  const urls = useRef(new Set<string>());
  const recorder = useRef<MediaRecorder | null>(null);
  const token = useRef(0);
  const [consent, setConsent] = useState(false);
  const [recording, setRecording] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [who, setWho] = useState("Doctor");
  const [audioSupported, setAudioSupported] = useState(false);

  function stop() {
    token.current++;
    const current = recorder.current;
    if (current && current.state !== "inactive") current.stop();
    current?.stream.getTracks().forEach((track) => track.stop());
    setStarting(false);
    setRecording(false);
    setConsent(false);
  }
  function pauseClips() {
    panel.current?.querySelectorAll("audio").forEach((el) => el.pause());
  }
  function dismiss() {
    setOpened(false);
    stop();
    pauseClips();
    setConfirm(false);
    panel.current?.close();
  }
  function clear() {
    stop();
    recorder.current = null;
    pauseClips();
    for (const url of urls.current) URL.revokeObjectURL(url);
    urls.current.clear();
    setClips([]);
    setOriginalFamily("");
    setNotes(["", "", ""]);
    setError("");
    setConfirm(false);
  }
  useEffect(() => {
    if (location.hash === "#visit" && !panel.current?.open)
      opener.current?.click();
    setAudioSupported(
      typeof MediaRecorder !== "undefined" &&
        !!navigator.mediaDevices?.getUserMedia,
    );
    const hide = () => {
      if (document.hidden) {
        stop();
        pauseClips();
      }
    };
    const leave = () => {
      setOpened(false);
      clear();
      panel.current?.close();
    };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", leave);
    const activeUrls = urls.current;
    return () => {
      token.current++;
      const current = recorder.current;
      recorder.current = null;
      if (current && current.state !== "inactive") current.stop();
      current?.stream.getTracks().forEach((t) => t.stop());
      for (const url of activeUrls) URL.revokeObjectURL(url);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", leave);
    };
  }, []);
  useEffect(() => {
    if (!recording) return;
    const start = Date.now();
    const interval = setInterval(
      () => setSeconds(Math.floor((Date.now() - start) / 1000)),
      1000,
    );
    const timeout = setTimeout(stop, 300000);
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [recording]);

  async function record() {
    if (!consent || starting || recorder.current) return;
    const id = ++token.current;
    setStarting(true);
    setError("");
    pauseClips();
    let media: MediaStream | undefined;
    try {
      media = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: false,
      });
      if (token.current !== id || document.hidden) {
        media.getTracks().forEach((t) => t.stop());
        return;
      }
      const item = new MediaRecorder(media);
      recorder.current = item;
      const chunks: Blob[] = [];
      const label =
        who +
        " · " +
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
      item.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      item.onstop = () => {
        item.stream.getTracks().forEach((t) => t.stop());
        if (recorder.current !== item) return;
        recorder.current = null;
        setRecording(false);
        setConsent(false);
        if (!chunks.length) {
          setError("No audio captured. Please try again.");
          return;
        }
        const url = URL.createObjectURL(
          new Blob(chunks, { type: item.mimeType || chunks[0]?.type }),
        );
        urls.current.add(url);
        setClips((prev) => [...prev, { url, label }]);
      };
      item.onerror = () => {
        if (recorder.current === item) {
          stop();
          setError(
            "Recording interrupted. Check the clip before relying on it.",
          );
        }
      };
      item.start(1000);
      setSeconds(0);
      setRecording(true);
    } catch {
      media?.getTracks().forEach((t) => t.stop());
      if (token.current === id) {
        recorder.current = null;
        setConsent(false);
        setError("Microphone unavailable. You can still type notes.");
      }
    } finally {
      if (token.current === id) setStarting(false);
    }
  }
  const [familyOnly, setFamilyOnly] = useState(false);
  function show(family: boolean) {
    setFamilyOnly(family);
    setOpened(true);
    onOpen();
    panel.current?.showModal();
    if (panel.current) panel.current.scrollTop = 0;
  }
  useImperativeHandle(openFamily, () => () => show(true));
  const hasContent = !!clips.length || notes.some(Boolean);
  return (
    <>
      <button
        type="button"
        ref={opener}
        className="visit-open"
        onClick={() => show(false)}
      >
        Visit notes{hasContent ? " •" : ""}
      </button>
      <dialog
        ref={panel}
        className="input-panel visit-panel"
        aria-label={familyOnly ? "Sarvam Cowork" : "Visit notes"}
        onCancel={(e) => {
          e.preventDefault();
          dismiss();
        }}
      >
        <div className="visit-title">
          {recording || starting ? (
            <button type="button" className="record-stop" onClick={stop}>
              {starting
                ? "Cancel microphone request"
                : "Stop recording · " +
                  Math.floor(seconds / 60) +
                  ":" +
                  String(seconds % 60).padStart(2, "0")}
            </button>
          ) : (
            <h2>{familyOnly ? "Sarvam Cowork" : "Visit notes"}</h2>
          )}
          <button type="button" onClick={dismiss}>
            Done
          </button>
        </div>
        {familyOnly ? (
          <p className="visit-info">
            Write a family update and ask Cowork to shorten it. Use fictional
            details only. Your draft is shared with Visit notes in this tab.
            Only the message you approve goes to Sarvam.
          </p>
        ) : (
          <>
            <p className="visit-info">
              Done keeps notes and audio in this tab until you reload or leave.
              Audio stays here. You can choose to share just your family
              message.
            </p>
            <small>
              Demo only. Use fictional details. Confirm instructions with your
              care team.
            </small>
            <details
              onToggle={(e) => {
                if (!e.currentTarget.open && (starting || recording)) stop();
              }}
            >
              <summary>Record a conversation in the room</summary>
              {audioSupported ? (
                <div className="visit-audio">
                  <p>
                    Uses the microphone for up to 5 minutes. It cannot capture
                    calls directly. Leaving this screen stops recording.
                  </p>
                  {!recording && !starting ? (
                    <>
                      <label>
                        Speaking with{" "}
                        <select
                          value={who}
                          onChange={(e) => setWho(e.target.value)}
                        >
                          <option>Doctor</option>
                          <option>Nurse</option>
                          <option>Other</option>
                        </select>
                      </label>
                      <label className="consent">
                        <input
                          type="checkbox"
                          checked={consent}
                          onChange={(e) => setConsent(e.target.checked)}
                        />
                        Everyone agreed to be recorded and this facility allows
                        it.
                      </label>
                      <button
                        type="button"
                        disabled={!consent}
                        onClick={record}
                      >
                        Start recording
                      </button>
                    </>
                  ) : (
                    <p role="status">
                      {starting
                        ? "Waiting for permission…"
                        : "Recording nearby audio. Stop before leaving the room."}
                    </p>
                  )}
                </div>
              ) : (
                <p>Recording is unavailable in this browser.</p>
              )}
            </details>
            {error && <p role="alert">{error}</p>}
            {clips.map(({ url, label }) => (
              <div className="visit-clip" key={url}>
                <strong>{label}</strong>
                <button
                  type="button"
                  aria-label={"Delete " + label}
                  onClick={() => {
                    URL.revokeObjectURL(url);
                    urls.current.delete(url);
                    setClips((prev) => prev.filter((c) => c.url !== url));
                  }}
                >
                  Delete
                </button>
                <audio
                  controls
                  hidden={recording || starting}
                  controlsList="nodownload"
                  aria-label={label}
                  src={url}
                  onPlay={(e) =>
                    panel.current?.querySelectorAll("audio").forEach((a) => {
                      if (a !== e.currentTarget) a.pause();
                    })
                  }
                />
              </div>
            ))}
          </>
        )}
        {fields.map(([title, hint], index) =>
          familyOnly && index !== 2 ? null : (
            <div className="visit-field" key={title}>
              <label htmlFor={"note" + index}>{title}</label>
              <textarea
                id={"note" + index}
                rows={3}
                maxLength={2000}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                placeholder={hint}
                value={notes[index] ?? ""}
                onChange={(e) => {
                  if (index === 2) setOriginalFamily("");
                  setNotes(
                    notes.map((v, i) => (i === index ? e.target.value : v)),
                  );
                }}
              />
              {index === 2 && originalFamily && (
                <button
                  type="button"
                  onClick={() => {
                    setNotes((old) =>
                      old.map((value, i) => (i === 2 ? originalFamily : value)),
                    );
                    setOriginalFamily("");
                  }}
                >
                  Undo Cowork edit
                </button>
              )}
              {opened &&
                index === 2 &&
                notes[2]?.trim() &&
                !recording &&
                !starting && (
                  <FamilyDraft
                    key={notes[2]}
                    text={notes[2]}
                    enabled={familyAgent}
                    expanded={familyOnly}
                    apply={(text) => {
                      setOriginalFamily(notes[2] ?? "");
                      setNotes((old) =>
                        old.map((v, i) => (i === 2 ? text : v)),
                      );
                    }}
                  />
                )}
              {index > 0 && (
                <button
                  type="button"
                  disabled={!notes[index]?.trim() || recording || starting}
                  onClick={() => {
                    pauseClips();
                    onShow(notes[index]!.trim());
                  }}
                >
                  {index === 1
                    ? "Show care team message"
                    : "Show family update"}
                </button>
              )}
            </div>
          ),
        )}
        {!familyOnly &&
          hasContent &&
          (confirm ? (
            <>
              <p>Erase all visit notes and recordings?</p>
              <button type="button" onClick={clear}>
                Yes, erase everything
              </button>
              <button type="button" onClick={() => setConfirm(false)}>
                Keep notes
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={starting || recording}
              onClick={() => setConfirm(true)}
            >
              Erase visit notes
            </button>
          ))}
      </dialog>
    </>
  );
}
