import { useState, useRef, useEffect } from "react";
import { familyTask } from "../lib/family";

export function FamilyDraft({
  text,
  enabled,
  expanded,
  apply,
}: {
  text: string;
  enabled: boolean;
  expanded?: boolean;
  apply: (s: string) => void;
}) {
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const [draft, setDraft] = useState("");
  const [consent, agree] = useState(false);
  const active = useRef<AbortController | null>(null);
  const task = familyTask(text);
  function reset() {
    active.current?.abort();
    active.current = null;
    setPending(false);
    setStatus("");
    setDraft("");
    agree(false);
  }
  useEffect(() => () => active.current?.abort(), []);
  async function tidy() {
    if (!consent || pending) return;
    const controller = new AbortController();
    active.current = controller;
    setStatus("");
    setPending(true);
    try {
      const res = await fetch("/api/family", {
        method: "POST",
        body: text,
        headers: { "X-Family-Consent": "reviewed" },
        signal: AbortSignal.any([
          controller.signal,
          AbortSignal.timeout(40000),
        ]),
      });
      const body = await res.json();
      if (!res.ok || typeof body.value !== "string") throw Error();
      if (controller.signal.aborted) return;
      if (body.value.trim() === text.trim()) {
        setStatus("Cowork suggested no changes. Your original is still here.");
      } else {
        setDraft(body.value);
      }
    } catch {
      if (!controller.signal.aborted)
        setStatus(
          "Draft unavailable. Your original is unchanged. You can still use Cowork manually.",
        );
    } finally {
      if (active.current === controller) {
        active.current = null;
        agree(false);
        setPending(false);
      }
    }
  }
  return (
    <details
      className="family-draft"
      open={expanded || undefined}
      onToggle={(e) => {
        if (!e.currentTarget.open) reset();
      }}
    >
      <summary>
        {enabled ? "Edit with Sarvam Cowork" : "Prepare a task for Cowork"}
      </summary>
      <div className="family-review">
        <p>
          Use fictional details only. Leave out names and medical information.
          Your recordings and care team notes stay here.
        </p>
        {enabled && (
          <>
            <strong>Your message</strong>
            <blockquote>{text}</blockquote>
          </>
        )}
        {enabled && (
          <>
            {draft ? (
              <>
                <strong>Suggested wording</strong>
                <blockquote aria-live="polite">{draft}</blockquote>
                <small>
                  Check the timing, requests and anything you’re unsure about.
                  Nothing is sent to family.
                </small>
                <button
                  type="button"
                  onClick={() => {
                    apply(draft);
                    reset();
                  }}
                >
                  Use this wording
                </button>
                <button type="button" className="keep-original" onClick={reset}>
                  Keep original
                </button>
              </>
            ) : (
              <>
                <label className="consent">
                  <input
                    type="checkbox"
                    checked={consent}
                    disabled={pending}
                    onChange={(e) => agree(e.target.checked)}
                  />
                  Send only this message to our Sarvam Cowork agent for editing.
                  Sarvam may retain a copy.
                </label>
                <button
                  type="button"
                  disabled={!pending && !consent}
                  onClick={pending ? reset : tidy}
                >
                  {pending ? "Cancel draft" : "Suggest wording"}
                </button>
              </>
            )}
          </>
        )}
        <details open={!enabled}>
          <summary>Use the Cowork website manually</summary>
          <div className="handoff">
            <p>
              In Sarvam Cowork, paste the task below. Review the result and
              paste the wording you want into My family update.
            </p>
            <textarea
              readOnly
              aria-label="Cowork task"
              rows={4}
              value={task}
              onFocus={(e) => e.currentTarget.select()}
            />
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(task);
                  setStatus("Task copied. Paste it into Cowork when ready.");
                } catch {
                  setStatus("Select and copy the task above.");
                }
              }}
            >
              Copy task for Cowork
            </button>
            <a
              href="https://indus.sarvam.ai/indus"
              rel="noreferrer"
              target="_blank"
            >
              Open Sarvam Cowork ↗
            </a>
          </div>
        </details>
        <small role="status">
          {pending ? "Editing your message…" : status}
        </small>
      </div>
    </details>
  );
}
