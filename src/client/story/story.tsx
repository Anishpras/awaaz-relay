"use client";
import Link from "next/link";
import { useRef, useState, useEffect } from "react";
import { SiteNav } from "../../app/site-nav";
import { chapters } from "./chapters";
import s from "./story.module.css";
export function Story() {
  const [index, setIndex] = useState(0),
    [sound, setSound] = useState(false),
    [warning, setWarning] = useState("");
  const holder = useRef<HTMLDivElement>(null),
    panel = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    audio = useRef<HTMLAudioElement>(null);
  const current = useRef(0),
    on = useRef(false),
    reduced = useRef(false),
    step = useRef(0);
  const max = chapters.length - 1;
  function pause() {
    on.current = false;
    audio.current?.pause();
    setSound(false);
  }
  function play(n: number) {
    const a = audio.current;
    if (!a) return;
    setWarning("");
    on.current = true;
    setSound(true);
    if (a.dataset.chapter !== String(n)) {
      a.src = "/story/" + n + ".mp3";
      a.dataset.chapter = String(n);
    }
    if (a.ended) a.currentTime = 0;
    a.play().catch((e) => {
      if (
        e.name !== "AbortError" &&
        on.current &&
        a.dataset.chapter === String(n)
      ) {
        pause();
        setWarning("Audio unavailable. Read along below.");
      }
    });
  }
  function go(n: number) {
    if (!holder.current) return;
    const y =
      holder.current.getBoundingClientRect().top +
      window.scrollY +
      n * step.current;
    window.scrollTo({
      top: y,
      behavior: reduced.current ? "instant" : "smooth",
    });
  }
  useEffect(() => {
    const wrap = holder.current!,
      view = panel.current!,
      surface = canvas.current!,
      player = audio.current!;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let active = true,
      position = 0,
      live = true,
      dispose: (() => void) | undefined;
    function update() {
      const rect = wrap.getBoundingClientRect();
      step.current = (rect.height - view.offsetHeight) / max;
      position = Math.max(0, Math.min(max, -rect.top / step.current));
      active = rect.top < innerHeight && rect.bottom > 0;
      const next = Math.round(position);
      if (
        rect.bottom < view.offsetHeight * 0.68 ||
        rect.top > innerHeight * 0.4
      )
        pause();
      if (next !== current.current) {
        current.current = next;
        setIndex(next);
        setWarning("");
        if (on.current) play(next);
        else {
          player.pause();
          player.removeAttribute("src");
          delete player.dataset.chapter;
          player.load();
        }
      }
    }
    function motion() {
      reduced.current = media.matches;
      if (media.matches) {
        dispose?.();
        dispose = undefined;
        surface.hidden = true;
        return;
      }
      import("./stage")
        .then(({ stage }) => {
          if (!live || media.matches || dispose) return;
          try {
            dispose = stage(
              surface,
              () => position,
              () => active,
            );
            surface.hidden = false;
          } catch {
            surface.hidden = true;
          }
        })
        .catch(() => {
          surface.hidden = true;
        });
    }
    function hidden() {
      if (document.hidden) pause();
    }
    function lose() {
      surface.hidden = true;
      dispose?.();
      dispose = undefined;
    }
    update();
    motion();
    const resize = new ResizeObserver(update);
    resize.observe(wrap);
    resize.observe(view);
    media.addEventListener("change", motion);
    window.addEventListener("scroll", update, { passive: true });
    document.addEventListener("visibilitychange", hidden);
    surface.addEventListener("webglcontextlost", lose);
    return () => {
      live = false;
      dispose?.();
      resize.disconnect();
      player.pause();
      media.removeEventListener("change", motion);
      window.removeEventListener("scroll", update);
      document.removeEventListener("visibilitychange", hidden);
      surface.removeEventListener("webglcontextlost", lose);
    };
  }, [max]);
  const [name, first, last, body, detail] = chapters[index]!;
  return (
    <div ref={holder} className={s.track}>
      <div ref={panel} className={s.frame}>
        <div
          className={s.art}
          aria-hidden="true"
          style={{ backgroundImage: "url(/story/" + index + ".jpg)" }}
        >
          <canvas ref={canvas} />
        </div>
        <SiteNav />
        <div className={s.body}>
          <div className={s.copy} aria-live="polite" key={index}>
            <span className={s.kicker}>
              0{index + 1} / 06　{name}
            </span>
            <h1>
              {first} <br />
              <em>{last}</em>
            </h1>
            <p>{body}</p>
            <p className={s.detail}>{detail}</p>
          </div>
          <div className={s.actions}>
            <button
              onClick={() => (sound ? pause() : play(index))}
              aria-label={sound ? "Pause story" : "Play story"}
            >
              <span aria-hidden="true">{sound ? "Ⅱ" : "▶"}</span>{" "}
              {sound ? "Pause story" : "Play story"}
            </button>
            <Link
              onClick={pause}
              href={index === 4 ? "/app#visit" : index === 0 ? "/demo" : "/app"}
            >
              {index === 4
                ? "Try visit notes"
                : index === 0
                  ? "Watch demo"
                  : "Try a reply"}{" "}
              ↗
            </Link>
          </div>
          {warning && <small role="status">{warning}</small>}
        </div>
        <audio
          ref={audio}
          preload="none"
          onEnded={() => {
            if (!on.current) return;
            if (index < max) go(index + 1);
            else pause();
          }}
        />
        <div className={s.controls}>
          <div className={s.steps}>
            {chapters.map(([title], i) => (
              <button
                key={title}
                aria-current={index === i ? "step" : undefined}
                aria-label={"Chapter " + (i + 1) + ": " + title}
                title={title}
                onClick={() => {
                  if (index === i && audio.current) {
                    audio.current.currentTime = 0;
                    if (sound) play(i);
                  } else {
                    if (Math.abs(index - i) > 1) pause();
                    go(i);
                  }
                }}
              />
            ))}
          </div>
          {index < max ? (
            <button className={s.next} onClick={() => go(index + 1)}>
              {index ? "Next chapter" : "Scroll to follow"} ↓
            </button>
          ) : (
            <a href="#how" onClick={pause}>
              Explore the app ↓
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
