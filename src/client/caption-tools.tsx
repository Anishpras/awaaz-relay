import { useEffect, useRef, useState } from "react";
import { languages, isLocale, type Locale } from "../lib/languages";

type Action = "translate" | "suggest";
interface Props {
  text: string;
  locale: Locale;
  canInsert: boolean;
  onInsert: (draft: string) => void;
}

export function CaptionTools({ text, locale, canInsert, onInsert }: Props) {
  const [target, setTarget] = useState<Locale>(
    locale === "en-IN" ? "hi-IN" : "en-IN",
  );
  const [pending, setPending] = useState<Action | null>(null);
  const [result, setResult] = useState<{
    action: Action;
    value: string;
  } | null>(null);
  const [error, setError] = useState("");
  const current = useRef<AbortController | null>(null);
  useEffect(() => () => current.current?.abort(), []);

  async function run(action: Action) {
    if (current.current) return;
    const controller = new AbortController();
    current.current = controller;
    setPending(action);
    setResult(null);
    setError("");
    try {
      const response = await fetch("/api/" + action, {
        method: "POST",
        body: text,
        signal: controller.signal,
        headers: { "X-Language": locale, "X-Target-Language": target },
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
      setResult({ action, value: data.value });
    } catch {
      if (!controller.signal.aborted)
        setError("Couldn’t process this caption. Please try again.");
    } finally {
      current.current = null;
      setPending(null);
    }
  }
  return (
    <div lang="en" className="caption-tools">
      <div className="caption-actions">
        <select
          aria-label="Translate caption into"
          value={target}
          disabled={!!pending}
          onChange={(e) => {
            const next = e.target.value;
            if (isLocale(next)) {
              setTarget(next);
              setResult(null);
              setError("");
            }
          }}
        >
          {Object.entries(languages)
            .filter(([code]) => code !== locale)
            .map(([code, label]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
        </select>
        <button
          type="button"
          disabled={!!pending}
          onClick={() => run("translate")}
        >
          Translate
        </button>
        <button
          type="button"
          disabled={!!pending}
          onClick={() => run("suggest")}
        >
          Suggest reply
        </button>
      </div>
      <div role="status">
        {pending && (pending === "translate" ? "Translating…" : "Drafting…")}
        {error}
        {result && (
          <>
            <small>
              {result.action === "translate"
                ? "Translation"
                : "Suggested reply · Review before speaking"}
            </small>
            <div
              className="caption-result"
              lang={result.action === "translate" ? target : locale}
            >
              {result.value}
            </div>
            {result.action === "suggest" &&
              (canInsert ? (
                <button type="button" onClick={() => onInsert(result.value)}>
                  Use draft
                </button>
              ) : (
                <small>
                  Finish your current reply before using this draft.
                </small>
              ))}
          </>
        )}
      </div>
    </div>
  );
}
