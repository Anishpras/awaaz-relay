import { Player } from "./player";
import { Tour } from "../../client/tour";
import { SiteNav } from "../site-nav";
import { Exchange } from "./exchange";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Your words. Your timing. · Awaaz Relay",
  description:
    "See how Anish answers Papa after surgery, keeps control of a family update and helps Papa practise waiting for a reply.",
};
export default function Demo() {
  return (
    <div className="story">
      <Player />
      <div id="guides">
        <SiteNav demo />
      </div>
      <main className="storyMain">
        <p>
          Fictional story · App screenshots · Synthetic voices in English, Hindi
          and Marathi
        </p>
        <section className="demoSteps" aria-label="Try the story">
          <div>
            <strong>01 / Take the call</strong>
            <p>
              With permission, put the call on speaker. Tap Listen on a second
              device, then Stop. Review your reply before tapping Speak.
            </p>
            <Link href="/app">Try a reply →</Link>
          </div>
          <div>
            <strong>02 / Tell family once</strong>
            <p>
              Use fictional text in My family update. Ask Cowork to shorten it.
              Check that “maybe” survives and undo any edit you dislike.
            </p>
            <Link href="/app#visit">Open visit notes →</Link>
          </div>
          <div>
            <strong>03 / Give them time</strong>
            <p>
              Choose Try a practice call, then Practice with a voice agent.
              Rehearse one short question in your browser. No phone number is
              dialled.
            </p>
            <Link href="/app">Practise as Papa →</Link>
          </div>
        </section>
        <section className="guided">
          <div>
            <span className="eyebrow">Recorded demo</span>
            <h2>
              Papa’s on <em>speaker.</em>
            </h2>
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
            Bulbul. Open the app to try it with your own words.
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
            src="/chai-for-two.mp4"
          >
            <track
              kind="captions"
              src="/chai-for-two.vtt"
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
