import Link from "next/link";
import { SiteNav } from "./site-nav";
import { Papa, Reply, Chai } from "./cutouts";
import { Scene } from "./scene";
import styles from "./paper.module.css";
export default function Landing() {
  return (
    <div className={"story " + styles.paper}>
      <SiteNav />
      <main className={"storyMain " + styles.book}>
        <section className={styles.chapter}>
          <div className={styles.copy}>
            <span className={styles.label}>01 / The call</span>
            <h1>
              It’s Papa.
              <br />
              He’s asking if
              <br />
              you’ll be <em>home.</em>
            </h1>
            <p>
              You’re resting your voice after surgery. You know exactly what you
              want to say. On his end, there’s just silence.
            </p>
            <p>
              We built Awaaz Relay so you can type the words and Papa can hear
              them on the call.
            </p>
            <div className="storyActions">
              <Link className="cta" href="/demo">
                Try the demo
              </Link>
              <a href="#how">See how it works ↓</a>
            </div>
          </div>
          <Scene
            clip="question"
            caption="“Will you come home tomorrow morning?”"
          >
            <Papa />
          </Scene>
        </section>
        <section id="how" className={styles.chapter}>
          <div className={styles.copy}>
            <span className={styles.label}>02 / Your turn</span>
            <h2>
              A pause is still
              <br />
              <em>your turn.</em>
            </h2>
            <p>
              Put Papa on speaker. Open Awaaz Relay on a second phone or laptop
              beside it.
            </p>
            <p>
              Type your answer in Hindi, Hinglish or another supported language.
              Read it back to yourself. Change your mind as many times as you
              like.
            </p>
            <p>
              Only when you tap <strong>Speak</strong> does your device read it
              aloud for Papa to hear.
            </p>
            <Link href="/app">Write your own reply →</Link>
          </div>
          <Scene clip="answer" caption="“Yes, let’s meet tomorrow morning.”">
            <Reply />
          </Scene>
        </section>
        <section className={styles.chapter}>
          <div className={styles.copy}>
            <span className={styles.label}>03 / Tomorrow morning</span>
            <h2>
              Papa puts out
              <br />
              <em>two cups.</em>
            </h2>
            <p>
              That was all he wanted to know. Whether to make chai for one, or
              for two.
            </p>
            <p>
              Some days you might say yes. Other days, “I’m not sure yet.”
              Either way, you get to answer for yourself.
            </p>
            <div className="storyActions">
              <Link className="cta" href="/app">
                Open app ↗
              </Link>
              <Link href="/demo#film">Watch Chai for Two</Link>
            </div>
          </div>
          <Scene caption="Sunday, 8:00 am">
            <Chai />
          </Scene>
        </section>
        <aside className={styles.note}>
          <strong>About this story</strong>
          <p>
            This illustrated family conversation uses recorded Sarvam voices. In
            the app, Speak sends your reply to Sarvam in live mode. Choose
            device voice to use installed voices instead. Awaaz Relay doesn’t
            place calls. If you’re in the same room, you can also show your
            reply in large text.
          </p>
          <Link href="/demo">Hear the Hindi and Tamil demo →</Link>
        </aside>
      </main>
    </div>
  );
}
