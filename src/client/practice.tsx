import { useEffect, useRef, useState } from "react";

const question = {
  "hi-IN": ["हिन्दी", "क्या आप कल सुबह घर आएंगे?"],
  "hi-Latn": ["Hinglish", "Kya aap kal subah ghar aayenge?"],
  "ta-IN": ["தமிழ்", "நாளை காலை வீட்டுக்கு வருவீங்களா?"],
  "en-IN": ["English", "Will you come home tomorrow morning?"],
} as const;
const answer = {
  "hi-IN": "हाँ, कल सुबह मिलते हैं।",
  "hi-Latn": "Haan, kal subah milte hain.",
  "ta-IN": "சரி, நாளைக் காலை பாக்கலாம்.",
  "en-IN": "Yes, let’s meet tomorrow morning.",
};

type Script = keyof typeof question;
const scripts = Object.keys(question) as Script[];

export function Practice({
  onDraft,
  initial,
}: {
  initial: Script;
  onDraft: (text: string, script: Script) => void;
}) {
  const [script, setScript] = useState<Script>(initial);
  const tamil = script === "ta-IN";
  const language = tamil ? "Tamil" : "Hindi";
  const [show, setShow] = useState(false);
  const questionAudio = useRef<HTMLAudioElement>(null);
  const edit = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (show) edit.current?.scrollIntoView({ block: "nearest" });
  }, [show]);
  const answerAudio = useRef<HTMLAudioElement>(null);
  function pause() {
    questionAudio.current?.pause();
    answerAudio.current?.pause();
  }
  useEffect(() => {
    function hide() {
      if (document.hidden) pause();
    }
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, []);
  return (
    <div className="practice">
      <div className="practice-top">
        <strong>Sunday at home</strong>
        <span>Recorded Sarvam sample · No microphone</span>
      </div>
      <div className="practice-tabs" role="group" aria-label="Sample language">
        {scripts.map((code) => (
          <button
            type="button"
            key={code}
            lang={code}
            aria-pressed={code === script}
            onClick={() => {
              pause();
              setScript(code);
            }}
          >
            {question[code][0]}
          </button>
        ))}
      </div>
      <div className="practice-line">
        <small>Papa · {tamil ? "Tamil dub · Content Studio" : "Hindi"}</small>
        <div aria-live="polite" lang={script}>
          {question[script][1]}
        </div>
        <audio
          aria-label={"Papa’s question in " + language}
          ref={questionAudio}
          controls
          preload="none"
          src={tamil ? "/practice/question-ta.wav" : "/practice/question.wav"}
          onPlay={() => answerAudio.current?.pause()}
        />
      </div>
      {!show ? (
        <button
          className="try-answer"
          type="button"
          onClick={() => {
            pause();
            setShow(true);
          }}
        >
          Preview a reply
        </button>
      ) : (
        <div className="practice-line practice-answer">
          <small>Possible reply · {language}</small>
          <div aria-live="polite" lang={script}>
            {answer[script]}
          </div>
          <audio
            aria-label={"Possible reply in " + language}
            ref={answerAudio}
            controls
            preload="none"
            src={tamil ? "/practice/answer-ta.wav" : "/practice/answer.wav"}
            onPlay={() => questionAudio.current?.pause()}
          />
          <button
            ref={edit}
            type="button"
            onClick={() => {
              pause();
              onDraft(answer[script], script);
            }}
          >
            Edit this reply
          </button>
        </div>
      )}
    </div>
  );
}
