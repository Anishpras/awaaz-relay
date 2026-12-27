import { Tour } from "../client/tour";
import { Install } from "../client/install";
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
            <span className={styles.label}>01 / When speaking is hard</span>
            <h1>
              Type a reply.
              <br /> Let Papa <em>hear it.</em>
            </h1>
            <p>
              You’re resting your voice after surgery. Papa calls to ask if
              you’ll be home tomorrow.
            </p>
            <p>
              Keep the call on speaker. On a{" "}
              <strong>second phone or laptop</strong>, ask Papa’s permission and
              tap <strong>Listen</strong> to see his words. Type your answer and
              tap <strong>Speak</strong> to read it aloud.
            </p>
            <p>
              In person, show large text or use{" "}
              <Link href="/app#visit">Visit notes</Link> to prepare a family
              update.
            </p>
            <div className="storyActions">
              <Link className="cta" href="/demo">
                Watch the story · 1:58
              </Link>
              <a href="#tour">Watch how Listen works ↓</a>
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
        <section className={styles.chapter}>
          <div className={styles.copy}>
            <span className={styles.label}>04 / After a visit</span>
            <h2>
              “What did the <em>doctor say?”</em>
            </h2>
            <p>
              By the third visitor, you’re tired of answering the same question.
              Write it down once. Keep a separate question for your care team
              and show family only the words you choose.
            </p>
            <p>
              Visit notes stay in this tab until you erase them, reload or
              leave. Try the demo with fictional details.
            </p>
            <p>
              Ask Sarvam Cowork to shorten just the family message. Compare the
              two versions, keep your own or undo the edit.
            </p>
            <Link href="/app#visit">Try visit notes →</Link>
          </div>
          <div className={styles.letter}>
            <span>Family update · Example</span>
            <p>
              “I’m resting. I’ll know more tomorrow. Can you bring my blue
              sweater?”
            </p>
          </div>
        </section>
        <aside className={styles.note}>
          <strong>Our mission · Your words. Your timing.</strong>
          <p>
            When speaking is hard, you should still get to answer for yourself.
            We built Awaaz Relay for people resting their voice after surgery,
            living with speech difficulties or talking across languages. A
            family call can be as simple as hearing a question, taking your time
            and answering in your own words.
          </p>
          <p>
            <b>Listen</b> captions the person beside you or on speakerphone.{" "}
            <b>Dictate</b> takes down your own words. <b>Speak</b> reads your
            reply aloud in the voice you choose.
          </p>
        </aside>
        <section className={styles.chapter}>
          <div className={styles.copy}>
            <span className={styles.label}>05 / Papa’s turn</span>
            <h2>
              Ask once.
              <br />
              <em>Give it time.</em>
            </h2>
            <p>
              Silence can make a parent nervous. While Anish types, Papa might
              ask three more questions. A browser practice call with a Sarvam
              voice agent helps him try one question and wait.
            </p>
            <p>
              Choose Try a practice call, then Practice with a voice agent. Use
              fictional details. It’s a rehearsal with AI.
            </p>
            <Link href="/app">Practise a family call →</Link>
          </div>
          <div className={styles.letter}>
            <span>Papa · Practice question</span>
            <p>“Should I bring your blue sweater?”</p>
          </div>
        </section>
        <Tour />
        <aside className={styles.note}>
          <strong>About this story</strong>
          <p>
            This illustrated family conversation uses recorded Sarvam voices. In
            the app, Speak sends your reply to Sarvam to read aloud. Awaaz Relay
            doesn’t place calls. If you’re in the same room, you can also show
            your reply in large text.
          </p>
          <div className="storyActions">
            <Link href="/demo">Hear the Hindi and Tamil demo →</Link>
            <Install />
          </div>
        </aside>
      </main>
    </div>
  );
}
