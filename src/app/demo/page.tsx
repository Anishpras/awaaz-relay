import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Chai for Two · Awaaz Relay",
  description:
    "A narrated 116-second family story for the Sarvam Year-End Hackathon.",
};
export default function Demo() {
  return (
    <div className="screening">
      <div className="film-heading">
        <h1>Chai for Two</h1>
        <Link href="/">Try Awaaz Relay</Link>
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
  );
}
