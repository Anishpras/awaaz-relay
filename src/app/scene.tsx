"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./paper.module.css";
export function Scene({
  children,
  clip,
  caption,
}: {
  children: ReactNode;
  clip?: "question" | "answer";
  caption: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const sound = useRef<HTMLAudioElement>(null);
  const [entered, setEntered] = useState(clip === "question");
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const node = frame.current;
    if (!node || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry && entry.intersectionRatio >= 0.25) setEntered(true);
        else {
          if (entry?.intersectionRatio) return;
          sound.current?.pause();
        }
      },
      { threshold: [0, 0.25] },
    );
    observer.observe(node);
    function onVisibility() {
      if (document.hidden) sound.current?.pause();
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);
  async function toggle() {
    const audio = sound.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    document.querySelectorAll("audio").forEach((other) => {
      if (other !== audio) other.pause();
    });
    if (audio.ended) audio.currentTime = 0;
    try {
      await audio.play();
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError"))
        setFailed(true);
    }
  }
  return (
    <div
      ref={frame}
      className={styles.scene}
      data-entered={entered}
      data-playing={playing}
    >
      {children}
      <div className={styles.caption}>{caption}</div>
      {clip && (
        <>
          <audio
            ref={sound}
            src={"/practice/" + clip + ".wav"}
            preload="none"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
          />
          {failed ? (
            <a className={styles.listen} href={"/practice/" + clip + ".wav"}>
              Open audio
            </a>
          ) : (
            <button className={styles.listen} onClick={toggle}>
              <span aria-hidden="true">{playing ? "Ⅱ" : "▶"}</span>
              {playing
                ? "Pause"
                : clip === "question"
                  ? "Hear Papa"
                  : "Hear the reply"}{" "}
              · Hindi
            </button>
          )}
        </>
      )}
    </div>
  );
}
