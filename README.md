# Awaaz Relay

A face-to-face conversation aid for families. Read captions when someone pauses, then type a reply to show in large text or play aloud. Quick phrases are available in Hindi, English, Tamil, Bengali, Marathi and Telugu.

## Try the device demo

[Open Awaaz Relay](https://awaaz-relay-eight.vercel.app/) on a phone or computer. Pick a language, select a quick reply, and press **Speak** or **Show text**. Installed voices vary by device. Only local browser voices are used in this demo. If no suitable voice is installed, text still works. The sample conversation is scripted. Live microphone captions need the local server with a Sarvam key.

## Run locally

Use Node.js 22.12 or newer and npm. This is a Next.js App Router project with React and strict TypeScript.

1. Run `npm ci`, then `npm run dev` in this directory.
2. Open http://127.0.0.1:4173 in a modern browser. Try the sample conversation, select a quick phrase and press **Show text**. Use **Aa** for larger captions.
3. To enable audio, set `SARVAM_API_KEY` in the server environment or a local ignored `.env` file, then restart and reload. Keep the key out of the browser and Git.
4. Choose a language and obtain consent. Press **Listen**, allow microphone access and speak. Pause until the caption appears before pressing **Stop**. Press **Speak** to play your typed reply. This stops listening to avoid feedback. Press **Listen** again for the next turn.

## Privacy and limitations

Local development and production scripts bind to loopback. The public Vercel demo runs in device mode. Text displayed with **Show text** stays in the tab. When a Sarvam key is configured, voice features send microphone phrases to [Saaras](https://docs.sarvam.ai/api-reference/speech-to-text/transcribe) and typed speech requests to [Bulbul](https://docs.sarvam.ai/api-reference/text-to-speech/convert) through a local server. These requests can consume credits. The app does not save recordings or transcripts to disk. **Clear** removes the conversation and draft. Stopping capture cancels pending captions, including the current unfinished phrase.

Captions use 16 kHz mono WAV segments after about half a second of quiet or eight seconds of speech. Background noise can affect the pause detector. The app uses a stock voice. There is no phone connection or voice cloning in this version.

## Verification

Run `npm run check` for formatting, strict type checking, and route handler, mocked API, microphone segmentation, WAV and G.711 μ-law tests. The 8 kHz tests cover audio formatting only. Live speech quality and phone interoperability require separate testing.

## Development

- `src/app` contains the conversation screen, layout, styles and API routes.
- `src/client` handles microphone access, speech playback and icons.
- `src/lib` contains the typed language catalog and PCM audio helpers.
- `src/server` validates requests and calls Sarvam. Keep API keys server-side.
- `worklet/mic.ts` runs on the audio thread. The dev, test and build commands compile it into an ignored browser asset. Run `npm run worklet` after changing it during development.
- `npm run build` followed by `npm start` runs the optimized app locally.
- `npm run format` formats the TypeScript and CSS. GitHub Actions checks formatting, types, tests and the production build.
