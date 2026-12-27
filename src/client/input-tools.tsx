import { useEffect, useRef, useState } from "react";
import type { Locale } from "../lib/languages";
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
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const toLatin = /[\u0900-\u097f]/.test(reply);
  useEffect(() => {
    const hide = () => {
      if (document.hidden && active.current) {
        active.current.abort();
        active.current = null;
        setPending(false);
        setFile(undefined);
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
    dialog.current?.close();
  }
  async function start(action: Tool, upload?: File) {
    setTool(action);
    setError("");
    if (!dialog.current?.open) dialog.current?.showModal();
    if (action === "document" && !upload) return;
    if (upload) setFile(undefined);
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    const { signal } = controller;
    setPending(true);
    function finish(value: string) {
      if (signal.aborted) return;
      controller.abort();
      active.current = null;
      setPending(false);
      if (value.trim()) {
        setEditing(true);
        setPreview(value);
      } else
        setError(
          action === "dictate"
            ? "Couldn’t hear a phrase. Close and try again."
            : "No text returned. Please try again.",
        );
    }
    try {
      if (action === "dictate") {
        const timer = setTimeout(() => finish(""), 25000);
        signal.addEventListener("abort", () => clearTimeout(timer), {
          once: true,
        });
        await capture(
          locale,
          signal,
          finish,
          () => finish(""),
          latin ? "latin" : "native",
        );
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
    } catch {
      if (!signal.aborted) finish("");
    }
  }
  const isNote = tool === "document";
  return (
    <>
      {locale === "hi-IN" && !!reply.trim() && (
        <button
          disabled={disabled}
          type="button"
          className="convert-script"
          onClick={() => start("script")}
        >
          {toLatin ? "Convert to Hinglish" : "Convert to Hindi"}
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
        onCancel={close}
        aria-labelledby="tool-title"
      >
        <h2 id="tool-title">
          {isNote
            ? "Read a family note"
            : tool === "dictate"
              ? "Dictate a reply"
              : toLatin
                ? "Review Hinglish"
                : "Review Hindi"}
        </h2>
        {isNote && !editing && !pending && (
          <>
            <p>
              Choose a clear PNG or JPEG up to 3 MB. Only send a photo you have
              permission to share with Sarvam.
            </p>
            <input
              aria-label="Photo of a note"
              type="file"
              accept="image/png,image/jpeg"
              onChange={(e) => {
                const next = e.target.files?.[0];
                const valid =
                  next &&
                  next.size <= 3000000 &&
                  ["image/jpeg", "image/png"].includes(next.type);
                setError(
                  next && !valid ? "Select a PNG or JPEG up to 3 MB." : "",
                );
                setFile(valid ? next : undefined);
              }}
            />

            <button
              disabled={!file}
              type="button"
              onClick={() => start("document", file)}
            >
              Send to Sarvam
            </button>
          </>
        )}
        {pending && (
          <p role="status">
            {tool === "dictate"
              ? "Speak one short phrase, then pause."
              : isNote
                ? "Reading your note…"
                : "Converting the script…"}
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
