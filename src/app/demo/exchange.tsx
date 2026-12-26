"use client";
import { useState, useRef } from "react";
const lines = [
  ["क्या आप कल सुबह घर आएंगे?", "हाँ, कल सुबह मिलते हैं।"],
  ["நாளை காலை வீட்டுக்கு வருவீங்களா?", "சரி, நாளைக் காலை பாக்கலாம்."],
] as const;
export function Exchange() {
  const [tamil, setTamil] = useState(false);
  const group = useRef<HTMLDivElement>(null);
  const stop = () =>
    group.current?.querySelectorAll("audio").forEach((a) => a.pause());
  return (
    <div className="exchange" ref={group}>
      <div className="switcher" role="group" aria-label="Recording language">
        {["Hindi", "Tamil"].map((name, i) => (
          <button
            key={name}
            aria-pressed={tamil === Boolean(i)}
            onClick={() => {
              stop();
              setTamil(Boolean(i));
            }}
          >
            {name}
          </button>
        ))}
      </div>
      {["Papa", "You"].map((who, i) => (
        <div className="turn" key={who}>
          <strong>{who}</strong>
          <div lang={tamil ? "ta" : "hi"}>{lines[tamil ? 1 : 0][i]}</div>
          <p>
            {i
              ? "Yes, let’s meet tomorrow morning."
              : "Will you come home tomorrow morning?"}
          </p>
          <audio
            controls
            preload="none"
            aria-label={who + " in " + (tamil ? "Tamil" : "Hindi")}
            onPlay={(e) =>
              group.current?.querySelectorAll("audio").forEach((a) => {
                if (a !== e.currentTarget) a.pause();
              })
            }
            src={
              "/practice/" +
              (i ? "answer" : "question") +
              (tamil ? "-ta" : "") +
              ".wav"
            }
          />
        </div>
      ))}
    </div>
  );
}
