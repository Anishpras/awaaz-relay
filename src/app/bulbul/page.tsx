import type { Metadata } from "next";
import { samples } from "./samples";
import { ListeningRoom } from "./room";
import styles from "./study.module.css";

export const metadata: Metadata = {
  title: "Bulbul v3 vs v4 Flash · Awaaz Relay listening notes",
  description:
    "Ten paired voice samples from Awaaz Relay. Hear how a correction, a pause or a change of mind can change the meaning of a family reply.",
  robots: { index: false, follow: false },
};
export default function Study() {
  const wins = samples.filter((s) => s.preferred === 4).length;
  return (
    <main className={styles.study}>
      <div className={styles.mast}>
        <span>Awaaz Relay</span>
        <small>Listening notes　/　28 Dec 2026</small>
      </div>
      <div className={styles.intro}>
        <small>Bulbul v3 &amp; v4 Flash</small>
        <h1>
          Can you hear me
          <br />
          <em>change my mind?</em>
        </h1>
        <p>
          In Awaaz Relay, a typed reply becomes the voice a family member hears.
          I listened to the same ten lines twice. A question should sound
          curious. A correction shouldn’t sound angry. And “maybe” needs room to
          breathe.
        </p>
        <p>
          I preferred v4 Flash on <b>{wins} lines</b> and v3 on{" "}
          <b>{samples.length - wins}</b>. Start with{" "}
          <a href="#sample-10">10 · Changing your mind</a> for the biggest
          difference, then <a href="#sample-06">06 · A correction</a> to hear
          where v4 helped.
        </p>
      </div>
      <aside>
        <b>How to listen</b>　Old is v3 (<code>shubh</code>). New is v4 Flash (
        <code>shubh_enhi_ads</code>). These are different voice presets, so the
        preferences reflect both voice and model. All 20 clips are synthetic,
        with fictional text. One listener, one take per version per line.
      </aside>
      <nav aria-label="Jump to sample">
        {samples.map((s) => (
          <a
            key={s.id}
            href={"#sample-" + s.id}
            aria-label={s.id + " " + s.name}
          >
            {s.id}
          </a>
        ))}
      </nav>
      <ListeningRoom>
        {samples.map((s) => (
          <article id={"sample-" + s.id} key={s.id}>
            <small>
              {s.id}　/　{s.name}
            </small>
            <h2 lang={s.id === "03" ? "hi-Latn" : s.language}>{s.words}</h2>
            <div className={styles.pair}>
              {(["old", "new"] as const).map((v) => (
                <div key={v}>
                  <div className={styles.label}>
                    <b>{v === "old" ? "Old · Bulbul v3" : "New · v4 Flash"}</b>
                    <span>{s[v].toLocaleString("en-IN")} ms response</span>
                  </div>
                  <audio
                    controls
                    preload="metadata"
                    aria-label={s.name + " " + v}
                    src={"/bulbul/" + s.id + "-" + v + ".wav"}
                  />
                </div>
              ))}
            </div>
            <div className={styles.note}>
              <b>My pick · {s.preferred === 4 ? "v4 Flash" : "v3"}</b>
              <p>{s.feedback}</p>
            </div>
          </article>
        ))}
      </ListeningRoom>
      <footer>
        <small>What I’d fix first</small>
        <h2>Give the speaker control over the pause.</h2>
        <p>
          Let me put a half-second pause after “हाँ” and keep the next words at
          their natural pace. Then let me preview the line before I play it to
          my family.
        </p>
        <p>
          V4 Flash returned the full audio faster on all ten requests. Median
          response time was 662 ms for v4 Flash and 979 ms for v3. The times
          above include network delay. They measure how long I waited for audio,
          not how fast the voice spoke.
        </p>
        <a href="#sample-01">Back to sample 01 ↑</a>
      </footer>
    </main>
  );
}
