import { useEffect, useState, useRef } from "react";
import { languageNames, type Locale } from "../lib/languages";
import {
  readReplies,
  repliesKey,
  saveReply,
  type SavedReply,
} from "../lib/quick-replies";
import styles from "./quick-replies.module.css";
export function QuickReplies({
  locale,
  items,
  lang,
  draft,
  disabled,
  onOpen,
  insert,
}: {
  locale: Locale;
  items: readonly string[];
  lang: string;
  draft: string;
  disabled: boolean;
  onOpen: () => void;
  insert: (text: string) => void;
}) {
  const storage = repliesKey(locale);
  const [rows, setRows] = useState<SavedReply[]>([]);
  const [error, setError] = useState("");
  const [edit, setEdit] = useState<SavedReply>();
  const [remove, setRemove] = useState<SavedReply>();
  const [value, setValue] = useState("");
  const panel = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const snapshot = useRef<string | null>(null);
  function reset() {
    setEdit(undefined);
    setRemove(undefined);
    setValue("");
    setError("");
  }
  useEffect(() => {
    function load() {
      try {
        const raw = localStorage.getItem(storage);
        const list = readReplies(raw);
        snapshot.current = raw;
        setRows(list);
      } catch {
        setError(
          "Browser storage is unavailable or unreadable. Use the built-in replies for now.",
        );
      }
    }
    function changed(e: StorageEvent) {
      if (e.key === storage || e.key === null) {
        reset();
        load();
      }
    }
    load();
    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  }, [storage]);
  function persist(next: SavedReply[]) {
    try {
      if (localStorage.getItem(storage) !== snapshot.current) {
        setError("Replies changed elsewhere. Reload to see them.");
        return;
      }
      const data = next.length ? JSON.stringify(next) : null;
      if (data) localStorage.setItem(storage, data);
      else localStorage.removeItem(storage);
      snapshot.current = data;
      setRows(next);
      reset();
      rail.current?.scrollTo(0, 0);
    } catch {
      setError("Couldn’t save on this device. Check your browser storage.");
    }
  }
  const pins = rows.filter((r) => r.pinned);
  return (
    <div id="phrases" aria-label="Quick replies">
      <button
        type="button"
        className={styles.manage}
        aria-haspopup="dialog"
        disabled={disabled}
        onClick={() => {
          onOpen();
          setValue(draft);
          panel.current?.showModal();
        }}
      >
        My replies
      </button>
      <div ref={rail} className={styles.rail}>
        {pins.map((r) => (
          <button
            key={"saved" + r.text}
            title={r.text}
            disabled={disabled}
            onClick={() => insert(r.text)}
          >
            <span aria-hidden="true">★</span>
            <span className={styles.clip}>{r.text}</span>
          </button>
        ))}
        {items.slice(0, 4).map((text) => (
          <button
            type="button"
            key={text}
            lang={lang}
            disabled={disabled}
            onClick={() => insert(text)}
          >
            {text}
          </button>
        ))}
      </div>
      <dialog
        className={"input-panel " + styles.panel}
        ref={panel}
        aria-label="My replies"
        onClose={reset}
      >
        <div className={styles.top}>
          <h2>My replies</h2>
          <button type="button" onClick={() => panel.current?.close()}>
            Done
          </button>
        </div>
        <small>
          {languageNames[locale]} · Saved in this browser, even offline. Anyone
          using it can see these replies. Clear chat keeps them.
        </small>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            try {
              persist(saveReply(rows, value, edit));
            } catch (cause) {
              setError((cause as Error).message);
            }
          }}
        >
          <label htmlFor="custom-reply">
            {edit ? "Edit reply" : "New reply"}
          </label>
          <textarea
            id="custom-reply"
            ref={field}
            placeholder="Give me a minute, I’m typing."
            rows={2}
            maxLength={400}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError("");
            }}
          />
          <div className={styles.tools}>
            <button className={styles.primary} disabled={!value.trim()}>
              {edit ? "Save changes" : "Save and pin"}
            </button>
            {edit && (
              <button type="button" onClick={reset}>
                Cancel
              </button>
            )}
          </div>
        </form>
        {error && <p role="alert">{error}</p>}
        {rows.length > 0 && (
          <small>
            Tap a reply to add it to your draft. Pinned replies appear above the
            keyboard.
          </small>
        )}
        {rows.map((r) => (
          <div key={r.text} className={styles.entry}>
            <button
              type="button"
              className={styles.use}
              onClick={() => {
                panel.current?.close();
                insert(r.text);
              }}
            >
              {r.text}
            </button>
            {remove === r ? (
              <div className={styles.tools}>
                <span>Delete this reply?</span>
                <button
                  onClick={() => persist(rows.filter((row) => row !== r))}
                >
                  Yes, delete
                </button>
                <button onClick={() => setRemove(undefined)}>Keep</button>
              </div>
            ) : (
              <div className={styles.tools}>
                <button
                  onClick={() =>
                    persist(
                      rows.map((row) =>
                        row === r ? { ...row, pinned: !row.pinned } : row,
                      ),
                    )
                  }
                >
                  {r.pinned ? "Unpin" : "Pin"}
                </button>
                <button
                  onClick={() => {
                    setRemove(undefined);
                    setEdit(r);
                    setValue(r.text);
                    setError("");
                    field.current?.focus();
                  }}
                >
                  Edit
                </button>
                <button onClick={() => setRemove(r)}>Delete</button>
              </div>
            )}
          </div>
        ))}
      </dialog>
    </div>
  );
}
