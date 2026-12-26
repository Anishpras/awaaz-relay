import Link from "next/link";
import Image from "next/image";
import { SiteNav } from "./site-nav";
export default function Landing() {
  return (
    <div className="story">
      <SiteNav />
      <main className="storyMain">
        <section className="homeHero">
          <div>
            <span className="eyebrow">Call Family More</span>
            <h1>
              When you can’t speak, you can still <em>call home.</em>
            </h1>
            <p>
              You’re resting your voice after surgery. Papa calls to ask if
              you’re coming home tomorrow. Type your answer and let Awaaz Relay
              read it aloud beside your speakerphone.
            </p>
            <div className="storyActions">
              <Link className="cta" href="/demo">
                <svg
                  width="15"
                  height="16"
                  viewBox="0 0 15 16"
                  aria-hidden="true"
                >
                  <path fill="currentColor" d="M2 1v14l12-7z" />
                </svg>
                Try the demo
              </Link>
              <Link href="/app">
                Open app <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
          <Image
            className="storyArt"
            src="/evening.svg"
            alt="A phone showing a call with Papa beside a cup of chai at sunset."
            width={580}
            height={560}
            priority
          />
        </section>
        <section id="how" className="how">
          <div>
            <span className="eyebrow">How it works</span>
            <h2>
              Two devices.
              <br />
              <em>One conversation.</em>
            </h2>
          </div>
          <ol>
            <li>
              <strong>Take the call on speaker.</strong> Keep your regular phone
              call going. Open Awaaz Relay on a second phone or laptop nearby.
            </li>
            <li>
              <strong>Write your reply.</strong> Type in your own words or
              choose a quick phrase. Check the words before you share them.
            </li>
            <li>
              <strong>Let Papa hear it.</strong> Tap Speak to play the reply
              through your device. If you’re together, use Show text instead.
            </li>
          </ol>
        </section>
        <section className="storyEnd">
          <h2>Hear it in Hindi or Tamil.</h2>
          <p>
            The recorded demo works without a microphone. The app uses voices
            installed on your device. It doesn’t place or record phone calls.
          </p>
          <Link href="/demo">Try the conversation →</Link>
        </section>
      </main>
    </div>
  );
}
