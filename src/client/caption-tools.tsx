import { useEffect, useRef, useState } from "react";
import {
  romanNames,
  scriptTag,
  languages,
  isLocale,
  type Locale,
} from "../lib/languages";

type Action = "translate" | "suggest" | "simplify" | "script";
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
  const [pending, setPending] = useState<Action | "review" | null>(null);
  const [result, setResult] = useState<{
    action: Action;
    value: string;
    review?: string;
  } | null>(null);
  const [error, setError] = useState("");
  const current = useRef<AbortController | null>(null);
  useEffect(() => () => current.current?.abort(), []);

  async function run(action: Action | "review") {
    if (current.current) return;
    const controller = new AbortController();
    current.current = controller;
    setPending(action);
    if (action !== "review") setResult(null);
    setError("");
    try {
      const response = await fetch("/api/" + action, {
        method: "POST",
        body: action === "review" ? result?.value : text,
        signal: controller.signal,
        headers: {
          "X-Language": locale,
          "X-Target-Language": target,
          "X-Script": "latin",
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
      if (action === "review") {
        if (data.value !== "possible" && data.value !== "unlikely")
          throw Error();
        const review =
          data.value === "possible"
            ? "This may agree to something or make a promise. Check the wording."
            : "No obvious commitment detected. Read the draft carefully.";
        setResult((previous) => previous && { ...previous, review });
      } else setResult({ action, value: data.value });
    } catch {
      if (!controller.signal.aborted)
        setError(
          action === "review"
            ? "Draft check unavailable. Review it yourself."
            : "Couldn’t process this caption. Please try again.",
        );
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
        {locale !== "en-IN" && (
          <button
            type="button"
            disabled={!!pending}
            onClick={() => run("script")}
          >
            Read in {romanNames[locale]}
          </button>
        )}
        <button
          type="button"
          disabled={!!pending}
          onClick={() => run("simplify")}
        >
          Simplify
        </button>
      </div>
      <div role="status">
        {pending &&
          (pending === "translate"
            ? "Translating…"
            : pending === "review"
              ? "Checking…"
              : "Drafting…")}
        {error}
        {result && (
          <>
            <small>
              {result.action === "translate"
                ? "Translation"
                : result.action === "script"
                  ? romanNames[locale]
                  : result.action === "simplify"
                    ? "Plain language · Check against the original"
                    : "Suggested reply · Check for promises you didn’t intend"}
            </small>
            <div
              className="caption-result"
              lang={
                result.action === "script"
                  ? scriptTag(locale, true)
                  : (result.action === "translate" ? target : locale).replace(
                      "od-IN",
                      "or-IN",
                    )
              }
            >
              {result.value}
            </div>
            {result.action === "suggest" &&
              (result.review ? (
                <small>{result.review}</small>
              ) : (
                <button
                  type="button"
                  disabled={!!pending}
                  onClick={() => run("review")}
                >
                  Check for commitments
                </button>
              ))}
            {result.action === "suggest" &&
              (canInsert ? (
                <button
                  type="button"
                  disabled={!!pending}
                  onClick={() => onInsert(result.value)}
                >
                  Edit draft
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
