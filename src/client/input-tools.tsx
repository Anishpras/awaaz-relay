import { microphoneError } from "../lib/microphone";
import { NotePhoto } from "./note-photo";
import { useEffect, useRef, useState } from "react";
import {
  romanNames,
  languageNames,
  hasNative,
  type Locale,
} from "../lib/languages";
import { capture } from "./speech";

type Props = {
  locale: Locale;
  latin: boolean;
  reply: string;
  disabled: boolean;
  onDraft: (value: string) => void;
  onNote: (value: string) => void;
};
type Tool = "document" | "dictate" | "script";
export function InputTools({
  locale,
  latin,
  reply,
  disabled,
  onDraft,
  onNote,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const active = useRef<AbortController | null>(null);
  const [tool, setTool] = useState<Tool>("document");
  const [editing, setEditing] = useState(false);
  const [preview, setPreview] = useState("");
  const [file, setFile] = useState<File>();
  const [audible, setAudible] = useState(false);
  const [listening, setListening] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const toLatin = hasNative(reply, locale);
  useEffect(() => {
    const hide = () => {
      if (document.hidden && active.current) {
        active.current.abort();
        active.current = null;
        setPending(false);
        setError("Request interrupted. Close and try again.");
      }
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      active.current?.abort();
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  function close() {
    active.current?.abort();
    active.current = null;
    setEditing(false);
    setFile(undefined);
    setPreview("");
    setError("");
    setPending(false);
    setNoteOpen(false);
    dialog.current?.close();
  }
  async function start(action: Tool, upload?: File) {
    setTool(action);
    setError("");
    if (!dialog.current?.open) dialog.current?.showModal();
    if (action === "document" && !upload) {
      setNoteOpen(true);
      return;
    }

    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    const { signal } = controller;
    setListening(false);
    setAudible(false);
    setPending(true);
    function finish(value: string, message?: string) {
      if (signal.aborted) return;
      controller.abort();
      active.current = null;
      setPending(false);
      if (value.trim()) {
        setEditing(true);
        setPreview(value);
      } else
        setError(
          message ??
            (action === "dictate"
              ? "Couldn’t hear a phrase. Close and try again."
              : "No text returned. Please try again."),
        );
    }
    try {
      if (action === "dictate") {
        await capture(
          locale,
          signal,
          finish,
          (message) => finish("", message),
          latin ? "latin" : "native",
          setAudible,
        );
        if (signal.aborted) return;
        setListening(true);
        const timer = setTimeout(() => finish(""), 25000);
        signal.addEventListener("abort", () => clearTimeout(timer), {
          once: true,
        });
        return;
      }
      const response = await fetch("/api/" + action, {
        method: "POST",
        body: upload ?? reply,
        signal,
        headers: {
          "X-Language": locale,
          "X-Script": toLatin ? "latin" : "native",
        },
      });
      if (!response.ok) throw Error();
      const data: unknown = await response.json();
      if (
        !data ||
        typeof data !== "object" ||
        !("value" in data) ||
        typeof data.value !== "string"
      )
        throw Error();
      finish(data.value);
    } catch (e) {
      if (!signal.aborted)
        finish("", action === "dictate" ? microphoneError(e) : undefined);
    }
  }
  const isNote = tool === "document";
  const [noteOpen, setNoteOpen] = useState(false);
  return (
    <>
      {locale !== "en-IN" && !!reply.trim() && (
        <button
          disabled={disabled}
          type="button"
          className="convert-script"
          onClick={() => start("script")}
        >
          {"Convert to " +
            (toLatin ? romanNames[locale] : languageNames[locale])}
        </button>
      )}
      {!reply && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => start("dictate")}
        >
          Dictate
        </button>
      )}
      <button
        type="button"
        disabled={disabled}
        onClick={() => start("document")}
      >
        Scan note
      </button>
      <dialog
        className="input-panel"
        ref={dialog}
        onCancel={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        aria-labelledby="tool-title"
      >
        <h2 id="tool-title">
          {isNote
            ? "Read a family note"
            : tool === "dictate"
              ? "Dictate a reply"
              : toLatin
                ? "Review " + romanNames[locale]
                : "Review " + languageNames[locale]}
        </h2>
        {isNote && noteOpen && !editing && !pending && (
          <NotePhoto
            file={file}
            onSelect={setFile}
            onError={setError}
            send={() => {
              if (file) void start("document", file);
            }}
          />
        )}
        {pending && (
          <p role="status">
            {tool === "dictate" ? (
              listening ? (
                <>
                  <strong>{audible ? "Sound detected." : "Speak now."}</strong>{" "}
                  Say your reply, then pause to review it.
                </>
              ) : (
                "Starting microphone… Allow access when prompted."
              )
            ) : isNote ? (
              "Reading your note…"
            ) : (
              "Converting the script…"
            )}
          </p>
        )}
        {error && <p role="alert">{error}</p>}
        {editing && (
          <>
            <p>Review and edit before using. Check names, numbers and dates.</p>
            <textarea
              aria-label="Review text"
              rows={5}
              value={preview}
              onChange={(e) => setPreview(e.target.value)}
            />
            <small>{preview.length} / 400 · Keep the part you need.</small>
            <button
              className="use-text"
              type="button"
              disabled={!preview.trim() || preview.length > 400}
              onClick={() => {
                (isNote ? onNote : onDraft)(preview.trim());
                close();
              }}
            >
              {isNote ? "Add to conversation" : "Use text"}
            </button>
          </>
        )}
        <button type="button" onClick={close}>
          Cancel
        </button>
      </dialog>
    </>
  );
}
