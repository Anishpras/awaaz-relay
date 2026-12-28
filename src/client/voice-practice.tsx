"use client";
import { useRef, useEffect, useState } from "react";
import type { ConversationAgent } from "@sarvam/voice-agents-sdk/browser";

export type VoiceConfig = {
  org_id: string;
  workspace_id: string;
  app_id: string;
};
export function VoicePractice({
  direct = false,
  config,
  pause,
}: {
  direct?: boolean;
  config: VoiceConfig;
  pause: () => void;
}) {
  const panel = useRef<HTMLDialogElement>(null);
  const session = useRef<AbortController | null>(null);
  const [phase, setPhase] = useState<"idle" | "starting" | "live">("idle");
  const [notice, setNotice] = useState("");
  const [lines, setLines] = useState<string[]>([]);
  const [consent, agree] = useState(false);
  function end(message = "Practice ended. Microphone off.") {
    session.current?.abort();
    session.current = null;
    setPhase("idle");
    setNotice(message);
    agree(false);
  }
  useEffect(() => {
    const leave = () => {
      if (session.current) end();
    };
    const hide = () => {
      if (document.hidden) leave();
    };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", leave);
    return () => {
      session.current?.abort();
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", leave);
    };
  }, []);
  async function start() {
    if (!consent || session.current) return;
    const controller = new AbortController();
    session.current = controller;
    const { signal } = controller;
    let agent: ConversationAgent | undefined;
    const timeout = setTimeout(
      () => end("Connection timed out. Try the recorded example."),
      20000,
    );
    let limit: ReturnType<typeof setTimeout> | undefined;
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timeout);
        clearTimeout(limit);
        void agent?.stop().catch(() => {});
      },
      { once: true },
    );
    setLines([]);
    setNotice("");
    setPhase("starting");
    try {
      const sdk = await import("@sarvam/voice-agents-sdk/browser");
      if (signal.aborted) return;
      class PracticeAudio extends sdk.BrowserAudioInterface {
        override async start(
          callback: Parameters<
            InstanceType<typeof sdk.BrowserAudioInterface>["start"]
          >[0],
        ) {
          if (signal.aborted) return;
          try {
            await super.start(callback);
          } catch (e) {
            if (!signal.aborted)
              end(
                "Could not open the microphone. Check permissions and try again.",
              );
            throw e;
          }
          if (signal.aborted) {
            await this.stop();
            return;
          }
          clearTimeout(timeout);
          setPhase("live");
          limit = setTimeout(
            () => end("Two-minute practice finished. Microphone off."),
            120000,
          );
        }
      }
      agent = new sdk.ConversationAgent({
        apiKey: "",
        baseUrl: "/api/practice/",
        customHeaders: { "X-Relay-Practice": "start" },
        config: {
          ...config,
          user_identifier: crypto.randomUUID(),
          user_identifier_type: "custom",
          interaction_type: sdk.InteractionType.CALL,
          input_sample_rate: 16000,
          output_sample_rate: 16000,
        },
        audioInterface: new PracticeAudio(),
        transcriptCallback: async (msg) => {
          if (!signal.aborted && msg.content?.trim())
            setLines((prev) => [
              ...prev.slice(-5),
              (msg.role === "user" ? "You" : "Practice partner") +
                " · " +
                msg.content,
            ]);
        },
        endCallback: async () => {
          if (!signal.aborted) end();
        },
      });
      await agent.start();
      if (signal.aborted) {
        await agent.stop();
        return;
      }
      if (!(await agent.waitForConnect(10)) && !signal.aborted)
        end("Couldn’t connect. Try the recorded example.");
    } catch {
      if (!signal.aborted)
        end(
          "Voice practice unavailable. You can still use the recorded example.",
        );
    }
  }
  return (
    <>
      <button
        className={direct ? "agent-link" : "practice-live"}
        onClick={() => {
          pause();
          panel.current?.showModal();
        }}
      >
        {direct ? (
          <>
            Voice agent<small>Practice a call</small>
          </>
        ) : (
          "Practice with a voice agent"
        )}
      </button>
      <dialog
        className="input-panel rehearsal"
        ref={panel}
        aria-label="Voice practice"
        onCancel={() => end()}
        onClose={() => {
          end("");
          setLines([]);
        }}
      >
        <h2>Practice a family call</h2>
        {phase === "idle" && (
          <p>
            For a family member or anyone comfortable speaking. Practice asking
            one short question at a time with an AI partner. No phone call is
            placed.
          </p>
        )}
        <p role="status">
          {phase === "starting"
            ? "Connecting… Allow the microphone when prompted."
            : phase === "live"
              ? "Microphone on · Speak and pause for an answer."
              : notice}
        </p>
        {!!lines.length && (
          <div role="log">
            {lines.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        )}
        {phase === "idle" ? (
          <>
            <label className="consent">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => agree(e.target.checked)}
              />
              I agree to stream my microphone to Sarvam for up to two minutes.
              Audio and transcripts may be stored. I’ll use fictional details.
            </label>
            <button className="use-text" disabled={!consent} onClick={start}>
              Start voice practice
            </button>
            <button onClick={() => panel.current?.close()}>
              {direct ? "Close" : "Back to sample"}
            </button>
          </>
        ) : (
          <button className="record-stop" onClick={() => end()}>
            End practice
          </button>
        )}
      </dialog>
    </>
  );
}
