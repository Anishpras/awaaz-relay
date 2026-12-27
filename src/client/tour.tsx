"use client";
import { useState } from "react";
const chapters = [
  [
    "listen",
    "Listen for captions",
    "Ask permission, then tap Listen. The microphone sends nearby speech to Sarvam. Pause to see captions, then tap Stop. Translate a question, simplify it or review a suggested reply before you speak.",
  ],
  [
    "voice",
    "Choose your voice",
    "Preview a male or female voice independently of gender. Reopen Voice to change it. If you can speak comfortably, record your own voice with consent and preview the AI clone for this session.",
  ],
  [
    "reply",
    "Reply in your language",
    "Choose from ten Indian languages and English. Type Tamil in English letters or use the native script. Check the conversion, then tap Speak. Try a quick phrase when typing feels tiring.",
  ],
  [
    "capture",
    "Dictate or scan",
    "Dictate puts your own words in a draft. Scan note reads a photo you have permission to share with Sarvam. Check the text before adding it.",
  ],
  [
    "visit",
    "Remember a visit",
    "Write down what you heard and what to ask next. Show just one family update. Optional room audio needs everyone’s permission and stays in this tab. Use fictional details in this prototype.",
  ],
  [
    "offline",
    "Show text offline",
    "Open Help and choose Install while online, then open the app once. Even without a connection, enlarge the text, choose a phrase and show your reply full screen.",
  ],
];
export function Tour() {
  const [index, choose] = useState(0);
  const [id, title, description] = chapters[index]!;
  return (
    <section id="tour" className="tour">
      <div>
        <small>AWAAZ RELAY / VIDEO GUIDES</small>
        <h2>See it in action</h2>
        {chapters.map(([key, name], i) => (
          <button
            key={key}
            aria-pressed={index === i}
            onClick={() => choose(i)}
          >
            0{i + 1}　{name}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <video
          key={id}
          aria-label={title}
          controls
          playsInline
          preload="none"
          poster={"/tour/" + id + ".jpg"}
          src={"/tour/" + id + ".mp4"}
        />
        <p>{description}</p>
        <a href="/app">Try it in the app →</a>
      </div>
    </section>
  );
}
