# Awaaz Relay

**Your words. Your timing.** Papa wants to know whether to make tea for two. You’re resting your voice after surgery, and you don’t know yet. We built Awaaz Relay so you can say “maybe” without someone else turning it into a yes.

[Watch the 2:22 hackathon demo](https://awaaz-relay-eight.vercel.app/demo.mp4) · [Play with English captions](https://awaaz-relay-eight.vercel.app/demo) · [Browse nine feature guides](https://awaaz-relay-eight.vercel.app/demo#tour)

With permission, put a call on speaker. On a second device, tap Listen, read the caption and type a reply. Review it before tapping Speak. In person, turn the screen to show only your answer. Families can practise asking one question at a time, and a person recovering can prepare one update for visitors without showing private notes.

[Start here](https://awaaz-relay-eight.vercel.app/) · [Watch the story and try Hindi or Tamil](https://awaaz-relay-eight.vercel.app/demo) · [Open the app](https://awaaz-relay-eight.vercel.app/app)

On the homepage, follow Papa’s call by scrolling or choose **Play story** for six narrated chapters. The Sarvam Bulbul narration is pre-generated. Listening needs no microphone or API key. The Three.js scene loads only on the homepage and uses stills for reduced motion or unavailable WebGL.

For a two-way conversation, tap **Translate** in the app. Choose the source and destination languages, type or dictate one phrase with permission, then translate. Read the result and tap **Speak** to play it in the selected language using a preset Sarvam voice. Choose **Let them reply** to reverse the languages. Translation and speech require a connection. The app does not infer or copy a listener’s accent.

In **My replies**, write a phrase and choose **Save and pin**. Tap a pinned phrase to insert it into the draft, then review it before choosing **Speak**. You can edit, unpin or delete phrases. They stay in this browser per language, including after **Clear chat**. Anyone using the same browser profile can see them.

[Watch a 15-second screen recording](https://awaaz-relay-eight.vercel.app/checkpoint-2.mp4) of a synthetic microphone question, live Saaras captions, Hinglish conversion and a reviewed Bulbul reply.

[Watch Chai for Two · 1m 56s](https://awaaz-relay-eight.vercel.app/demo#film) · [See the app walkthrough · 60s](https://awaaz-relay-eight.vercel.app/walkthrough.mp4) · [Try the recorded demo](https://awaaz-relay-eight.vercel.app/app)

*Chai for Two* is an animated story about Anish finding his way home for Sunday tea. The interface is illustrated from the app. The English narration and Hindi dialogue use synthetic speech. Select English captions in the video player to follow the story with the sound off. The separate walkthrough shows the local app screens.

For a family call, put the app on a second device beside a speakerphone. Ask permission, listen through one question, then stop and review the caption. A suggested answer can accidentally make a promise. Check it, edit it and tap **Speak** when ready. Audio passes through the room, so try a quiet setting. This app cannot place or intercept calls.

In person, tap **Show text** to fill the screen without showing earlier messages. **Rotate 180°** lets a person across the table read it without taking the phone. Return with **Back to chat** or Escape.

Quick replies and sample conversations support Hindi, Bengali, Marathi, Tamil, Telugu, Gujarati, Kannada, Malayalam, Punjabi, Odia and English.

## Install and use offline

Open [/app](https://awaaz-relay-eight.vercel.app/app) and open **Help → Install** for browser-specific instructions. On iPhone, use Safari’s Share menu and Add to Home Screen. Launch once while online. The installed app starts at the conversation. A production service worker caches the public conversation page, icons, manifest and versioned scripts and styles. Text, phrases and full-screen display work offline. Speech, captions, transliteration and photo reading need a connection. The optional name and gender, preset voice, language, script and text-size preferences are saved to local storage. Clearing site data removes the offline copy and preferences.

## Accessibility and family tools

Open **Help → Reading & reach** to move the conversation controls near your thumb or increase text and reply sizes. These choices persist in the browser. Listen and Dictate indicate when sound is detected. Sound detection does not guarantee an accurate transcript.

**Live family practice with Sarvam Voice Agents** opens from **Voice agent** on the conversation screen or **Try a practice call → Practice with a voice agent**. A family member can rehearse a short question like “Should I bring a sweater?” and get spoken feedback with captions. Use fictional details. The microphone starts only after consent. Sarvam may retain audio and transcripts. Press **End practice** to stop. This browser exercise does not dial a phone number.

**Sarvam Cowork** helps turn a rambling family update into a short message. Tap **Cowork** on the conversation screen to edit the family message directly. Alternatively, in [Visit notes](https://awaaz-relay-eight.vercel.app/app#visit), type a fictional message under **My family update**, open **Edit with Sarvam Cowork**, review the consent and select **Suggest wording**. Try “matlab matlab kal shayad main na aa paun please mera wait mat karna”. Check that *shayad* and *mat* survive. Choose **Keep original** or **Use this wording**. You can undo the last change until you edit the field. Nothing is sent to relatives.

The server talks to a dedicated Indus Cowork agent through the Managed Agents API. Only the family field goes into its prompt. The website handoff is available when automatic editing is unavailable. See [agent setup and privacy](AGENT-SETUP.md).

## Visit notes · fictional demo

Open [Visit notes](https://awaaz-relay-eight.vercel.app/app#visit) to keep a temporary note, prepare a message for the care team and show family a separate update. Each display contains only the chosen field. Done returns to the conversation and retains notes in the tab. Erase visit notes clears all three fields and clips. Reloading, navigating away, or closing the app can lose the entire visit.

Recording is optional and requires microphone support, everyone's consent and facility permission. It captures nearby sound only. Stop after each question, or let the five-minute timer stop the clip. Hiding the tab or closing the dialog stops capture. Audio stays in memory for playback. There is no automatic transcription, recording of phone lines, sharing, or clinical storage. The other conversation tools use Sarvam, so keep health information out of them.

This prototype is for fictional data. It has not been assessed for HIPAA compliance. Do not use it for patient records. Verify instructions directly with the care team.

## Try the recorded demo

With Hindi, English or Tamil selected and the composer empty, press **Try a practice call**. Play Papa’s question, switch among Hindi, Hinglish, English and Tamil, then choose **Preview a reply · Yes**. If you can’t promise a visit, choose **I’m not sure · Edit reply** instead. Papa’s question stays in view while you edit your answer. Nothing is spoken automatically. Play the recorded answer or select **Edit this reply** to change it and use **Show text**. The sample pairs previously generated Bulbul audio with fixed captions and translations. It needs no key or live microphone. Edited text never plays through the sample recording.

**Tamil audio** switches both clips to pre-generated [Sarvam Content Studio dubs](https://docs.sarvam.ai/creative/api/dubbing/overview) with reviewed Tamil captions. English and Hinglish keep the original Hindi audio. Dubbing runs only when the maintainer prepares sample assets. The browser never submits user audio to this service.

To regenerate just one sample with a local dev key and available credits, run `node --env-file=.env.local --import tsx scripts/dub-sample.mts question` or replace `question` with `answer`. This submits the corresponding bundled synthetic WAV, disables voice cloning and replaces its Tamil WAV after the export completes. Check the returned subtitle against the displayed caption before shipping. Set `DUB_JOB_ID` to resume a started job without submitting it again.



[Open Awaaz Relay](https://awaaz-relay-eight.vercel.app/app) on a phone or computer. Pick a language, select a quick reply, and press **Speak** or **Show text**. Speech uses Sarvam exclusively. Without a configured key you can still show text and try the recorded demo. The sample conversation is scripted. Microphone captions need Sarvam live mode.

## Typing with English letters

All ten Indian languages have Roman and native shortcuts. Select Tamil and type “Naalai sandhippom” in Tanglish. **Speak** converts Roman input to Tamil script before sending it to Bulbul with Tamil selected. **Convert to Tamil** lets you check or edit the text first. The same flow works for Hindi, Bengali, Marathi, Telugu, Gujarati, Kannada, Malayalam, Punjabi and Odia. English goes straight to speech.

Conversion changes the script, not the meaning or language. Spelling, names and borrowed words can be ambiguous. Mixed native and Roman text goes directly to speech. Use the selected script for important details. Show text preserves the words you typed.

### Hindi and Hinglish

With Hindi selected, **Hinglish** starts with Roman shortcuts such as “Ek minute”. Switch to **हिन्दी** for “एक मिनट”. You can type either script at any time. Changing shortcuts preserves your draft.

While online, try typing “Haan, kal subah milte hain.” Choose **Convert to Hindi**, review “हाँ, कल सुबह मिलते हैं।” and press **Use text** before **Speak**. **Convert to Hinglish** converts back. **Read in Hinglish** below a Hindi caption changes the script, while **Translate** changes the language. Both use Sarvam’s [text APIs](https://docs.sarvam.ai/api-reference/text/transliterate-text). Mixed names and spellings can need correction.

### More ways to join the conversation

- **Dictate** appears beside an empty composer. Say a short phrase and pause. [Dictate](https://docs.sarvam.ai/api/api-guides-tutorials/dictate/overview) returns an editable draft in the selected script. The first phrase is captured for up to eight seconds. Listening and dictation are separate actions.
- **Scan note** lets you drop or choose one PNG or JPEG up to 3 MB, or open the camera and take a photo. Review the preview before sending. Canceling the picker keeps the dialog and your previous photo. Select the language first. **Send to Sarvam** uploads the image to [Document AI](https://docs.sarvam.ai/api/api-guides-tutorials/document-ai/overview). Correct any errors and keep up to 400 characters. **Add to conversation** inserts the text without speaking it. Cancel stops local polling but cannot retract an upload.
- **Simplify** offers a shorter version of a caption or note using Gemma 4 through [Token Factory](https://docs.sarvam.ai/api/token-factory/chat-completions). Compare it with the original before relying on dates or details.

## Run locally

Use Node.js 22.12 or newer. **pnpm** is the default for development, CI and deployment. The app uses Next.js App Router, React and strict TypeScript.

```sh
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) and select **Open app**. Try the sample conversation, pick a quick phrase and press **Show text**. Use **Aa** for larger captions.

### Package manager commands

Choose one column per checkout. The repository tracks only `pnpm-lock.yaml`. For the same dependency versions as CI, use `pnpm install --frozen-lockfile`.

| Task | pnpm (default) | Yarn | npm |
| --- | --- | --- | --- |
| Install | `pnpm install` | `yarn install` | `npm install` |
| Develop | `pnpm dev` | `yarn dev` | `npm run dev` |
| Check types | `pnpm typecheck` | `yarn typecheck` | `npm run typecheck` |
| Test | `pnpm test` | `yarn test` | `npm test` |
| Format | `pnpm format` | `yarn format` | `npm run format` |
| Run all checks | `pnpm check` | `yarn run check` | `npm run check` |
| Build | `pnpm build` | `yarn build` | `npm run build` |
| Start production build | `pnpm start` | `yarn start` | `npm start` |
| Recompile microphone worklet | `pnpm worklet` | `yarn worklet` | `npm run worklet` |

Both local servers use [localhost:3000](http://localhost:3000). Stop the development server before starting the production build.

### Sarvam voice setup

1. Set `SARVAM_API_KEY` in the server environment or an ignored `.env.local` file, then restart and reload. Keep the key out of the browser and Git.
2. Choose a language and obtain consent. Press **Listen**, allow microphone access and speak. Pause until the caption appears before pressing **Stop**. Press **Speak** to play your typed reply. This stops listening to avoid feedback. Press **Listen** again for the next turn.

### Vercel production

Set the sensitive server variable `SARVAM_API_KEY` for Production only and redeploy. The allowed HTTPS origin is `https://awaaz-relay-eight.vercel.app`. Preview hosts cannot use the relay. The status endpoint reports configuration only. Verify with a synthetic reply before sharing. Remove the variable and redeploy to disable live features.

This is a public demo. Same-origin checks are not authentication. A per-instance guard allows 30 units per IP and 240 total each minute. A note costs 10 units and other calls cost one. Instances scale independently and reset on restart, so this is not a spending cap. Monitor provider usage and set account limits where available.

### Caption tools

With a server key configured, try the Hindi sample conversation or use a live caption. Select a second language and click **Translate** to see [Sarvam Translate](https://docs.sarvam.ai/api-reference/text/translate-text) alongside the original. Click **Suggest reply** to request a short [Sarvam 105B Conversations](https://docs.sarvam.ai/api/token-factory/chat-completions) draft in the caption language. Review it, then select **Edit draft** to edit it before choosing **Show text** or **Speak**. Use the same conversation language as the caption and an empty composer to insert a draft.

Translation and drafting send the selected caption (up to 400 characters) and language settings to Sarvam. **Check for commitments** optionally sends just the suggested draft to [Sarvam Prism](https://docs.sarvam.ai/api/token-factory/decisions-api). A score of 0.5 or higher flags possible consent or promises. This heuristic can miss commitments and does not cover later edits. Suggestions can be wrong and are never spoken automatically. Requests may use API credits.

## Privacy and limitations

Local development and production scripts bind to loopback. The public app checks /api/status for live mode. Text displayed with **Show text** stays in the tab. When a Sarvam key is configured, voice features send microphone phrases to [Saaras](https://docs.sarvam.ai/api-reference/speech-to-text/transcribe) and typed speech requests to [Bulbul](https://docs.sarvam.ai/api-reference/text-to-speech/convert) through the app server. These requests can consume credits. The app does not save recordings or transcripts to disk. Voice, script conversion, note processing and caption actions send the selected content to Sarvam and may use credits. Only upload content you have permission to share. **Clear** removes the conversation and draft. Stopping capture cancels pending captions, including the current unfinished phrase.

Captions use 16 kHz mono WAV segments after about half a second of quiet or eight seconds of speech. Background noise can affect the pause detector. Voice lets you preview preset voices or opt into a session-only AI clone of your own voice. The microphone records 12 seconds locally. Preview and each cloned reply send the reference and text to Sarvam /voices/clone. No voice ID is created. Remove the sample or reload to clear it locally. There is no direct phone connection.

## Verification

On 25 December, we tested a short tea question in each of the ten Indian languages through Bulbul, Saaras and translation to English. All returned usable responses. Odia transcription differed slightly in wording. The narrated walkthrough uses screenshots from a local run with synthetic Hindi microphone input, actual API responses and the resulting speech. We also checked a synthetic family note, a Roman Hindi dictated draft and a simplified English caption. These checks do not establish accuracy for real calls or noisy rooms.

Run `pnpm check` for formatting, strict type checking, and route handler, mocked API, microphone segmentation, WAV and G.711 μ-law tests. The 8 kHz tests cover audio formatting only. Live speech quality and phone interoperability require separate testing.

## Development

- `src/app` contains the conversation screen, layout, styles and API routes.
- `src/client` handles microphone access, speech playback and icons.
- `src/lib` contains the typed language catalog and PCM audio helpers.
- `src/server` validates requests and calls Sarvam. Keep API keys server-side.
- `worklet/mic.ts` runs on the audio thread. The dev, test and build commands compile it into an ignored browser asset. Run `pnpm worklet` after changing it during development.
- `pnpm build` followed by `pnpm start` runs the optimized app locally.
- `pnpm format` formats the TypeScript and CSS. GitHub Actions checks formatting, types, tests and the production build.

On Dec 27, one Roman-script phrase per Indian language completed transliteration and Bulbul playback. This tests the flow, not pronunciation accuracy. In one Kannada trial, `Naale belagge sigona` returned `ನಾಳೆ ಬೆಳಗ್ಗೆ ಸಿಗೋ`, shortening the intended final word `ಸಿಗೋಣ`. Check the converted spelling before speaking if the exact wording matters.
