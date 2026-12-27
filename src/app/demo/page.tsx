import { Tour } from "../../client/tour";
import { SiteNav } from "../site-nav";
import { Exchange } from "./exchange";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Family call demo · Awaaz Relay",
  description:
    "Hear a recorded exchange in Hindi or Tamil and try a reply of your own.",
};
export default function Demo() {
  return (
    <div className="story">
      <SiteNav demo />
      <main className="storyMain">
        <section className="guided">
          <div>
            <span className="eyebrow">Recorded demo</span>
            <h1>
              Papa’s on <em>speaker.</em>
            </h1>
            <p>
              You’re saving your voice after surgery. Play Papa’s question, then
              hear how a typed reply sounds on the call.
            </p>
            <p>
              These are recorded Sarvam voices. No microphone or sign-in needed.
            </p>
            <div className="storyActions">
              <Link className="cta" href="/app">
                Write your reply →
              </Link>
              <a href="#film">Watch the film</a>
            </div>
          </div>
          <Exchange />
        </section>
        <Tour />
        <section className="evidence">
          <h2>See the live caption test.</h2>
          <p>
            In this 15-second recording, Saaras captions a synthetic microphone
            question. A typed Hinglish reply is converted to Hindi and read by
            Bulbul. Open the app in Sarvam live mode to try it with your own
            words.
          </p>
          <a href="/checkpoint-2.mp4">Play screen recording →</a>
        </section>
        <div className="screening" id="film">
          <div className="film-heading">
            <h2>Chai for Two</h2>
            <Link href="/app">Try Awaaz Relay</Link>
          </div>
          <video
            aria-label="Chai for Two, a family story"
            controls
            playsInline
            preload="metadata"
            poster="/chai-for-two.jpg"
            src="/demo.mp4"
          >
            <track
              kind="captions"
              src="/captions.vtt"
              srcLang="en"
              label="English"
            />
          </video>
          <div className="film-links">
            <span>English narration · Hindi dialogue · 1:56</span>
            <a href="/walkthrough.mp4">See the app walkthrough</a>
          </div>
        </div>
      </main>
    </div>
  );
}
