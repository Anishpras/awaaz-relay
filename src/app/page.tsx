import Link from "next/link";
import { Tour } from "../client/tour";
import { Install } from "../client/install";
import { Story } from "../client/story/story";
import { chapters } from "../client/story/chapters";
import styles from "./paper.module.css";
export default function Landing() {
  return (
    <div className="story">
      <Story />
      <main className={"storyMain " + styles.book} id="how">
        <section className={styles.chapter}>
          <div className={styles.copy}>
            <span className={styles.label}>On a call</span>
            <h2>Stay on the line.</h2>
            <p>
              Put your call on speaker. Open Awaaz Relay on a second phone or
              laptop. Ask permission, then tap <b>Listen</b> for captions. Tap
              Stop when the other person finishes.
            </p>
            <p>
              Type in English or ten Indian languages, including Hindi and Tamil
              in English letters. Check the wording. Tap <b>Speak</b> to play
              your answer near the call phone.
            </p>
            <Link href="/app">Open the conversation →</Link>
          </div>
          <div className={styles.letter}>
            <span>My replies · Saved on this device</span>
            <p>“Papa, ek minute. Main type kar raha hoon.”</p>
            <p>“Papa, one minute. I’m typing.”</p>
          </div>
        </section>
        <section className={styles.chapter}>
          <div className={styles.copy}>
            <span className={styles.label}>In the same room</span>
            <h2>Show just your answer.</h2>
            <p>
              Tap <b>My replies</b> to save phrases you use every day. Pick one,
              then tap <b>Show text</b>. Rotate the words for someone sitting
              across from you. Saved replies work offline in this browser.
            </p>
            <p>
              In Visit notes, keep the family update separate from your
              questions. Use fictional details in this prototype.
            </p>
            <Link href="/app#visit">Try visit notes →</Link>
          </div>
          <div className={styles.letter}>
            <span>Across the table</span>
            <p>“Can you sit with me for a while?”</p>
          </div>
        </section>
        <Tour />
        <details className={styles.note}>
          <summary>Read the story · Sarvam narration transcript</summary>
          {chapters.map(([title, a, b, c, d]) => (
            <div key={title}>
              <h3>
                {a} {b}
              </h3>
              <p>
                {c} {d}
              </p>
            </div>
          ))}
        </details>
        <aside className={styles.note}>
          <strong>Your words. Your timing.</strong>
          <p>
            Awaaz Relay plays your reply aloud. It doesn’t place or intercept
            calls. The story uses synthetic Sarvam voices. In the app, speech
            and captions use Sarvam. Saved replies stay in this browser until
            you delete them or clear site data.
          </p>
          <div className="storyActions">
            <Link href="/demo">Try the Hindi and Tamil demo →</Link>
            <Install />
          </div>
        </aside>
      </main>
    </div>
  );
}
