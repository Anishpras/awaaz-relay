"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./player.module.css";

type Video = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

export function Player() {
  const ref = useRef<Video>(null);
  const [sound, setSound] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const video = ref.current!;
    let live = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry && entry.intersectionRatio < 0.45 && !video.paused)
          video.pause();
      },
      { threshold: [0.45] },
    );
    observer.observe(video);
    async function start() {
      if (location.hash || window.scrollY > video.clientHeight / 2) return;
      try {
        await video.play();
      } catch (e) {
        if (
          !live ||
          !(e instanceof DOMException) ||
          e.name !== "NotAllowedError"
        )
          return;
        video.muted = true;
        try {
          await video.play();
        } catch {
          if (live) setBlocked(true);
        }
      }
    }
    if (video.error) setFailed(true);
    else void start();
    return () => {
      live = false;
      observer.disconnect();
      video.pause();
    };
  }, []);
  function listen() {
    const video = ref.current!;
    video.muted = false;
    if (video.volume === 0) video.volume = 1;
    void video.play().catch(() => setBlocked(true));
  }
  function fullscreen() {
    const video = ref.current!;
    if (video.paused || video.muted) listen();
    if (video.requestFullscreen)
      void video
        .requestFullscreen()
        .catch(() => video.webkitEnterFullscreen?.());
    else video.webkitEnterFullscreen?.();
  }
  return (
    <section className={styles.stage} aria-label="Awaaz Relay demo">
      <video
        ref={ref}
        controls
        playsInline
        preload="auto"
        poster="/relay-demo.jpg"
        src="/demo.mp4"
        aria-label="Awaaz Relay hackathon demo"
        onError={() => setFailed(true)}
        onPlaying={() => setBlocked(false)}
        onVolumeChange={(e) =>
          setSound(!e.currentTarget.muted && e.currentTarget.volume > 0)
        }
      >
        <track
          kind="captions"
          src="/captions.vtt"
          srcLang="en"
          label="English"
          default
        />
      </video>
      <div className={styles.bar}>
        {failed ? (
          <a href="/demo.mp4">Open video directly</a>
        ) : (
          <>
            {(!sound || blocked) && (
              <button className={styles.listen} onClick={listen}>
                {blocked ? "Play with sound" : "Sound on"}
              </button>
            )}
            <button onClick={fullscreen}>Full screen</button>
          </>
        )}
        <a href="#guides" onClick={() => ref.current?.pause()}>
          Guides ↓
        </a>
      </div>
    </section>
  );
}
