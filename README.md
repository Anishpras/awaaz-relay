# Awaaz Relay

A face-to-face conversation aid for families. Read captions when someone pauses, then type a reply to show in large text or play aloud. Quick phrases are available in Hindi, English, Tamil, Bengali, Marathi and Telugu.

## Try the device demo

[Open Awaaz Relay](https://awaaz-relay-eight.vercel.app/) on a phone or computer. Pick a language, select a quick reply, and press **Speak** or **Show text**. Installed voices vary by device. Only local browser voices are used in this demo. If no suitable voice is installed, text still works. The sample conversation is scripted. Live microphone captions need the local server with a Sarvam key.

## Run locally

Use Node.js 22.12 or newer. **pnpm** is the default for development, CI and deployment. The app uses Next.js App Router, React and strict TypeScript.

```sh
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Try the sample conversation, pick a quick phrase and press **Show text**. Use **Aa** for larger captions.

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

### Optional Sarvam voice setup

1. Set `SARVAM_API_KEY` in the server environment or an ignored `.env.local` file, then restart and reload. Keep the key out of the browser and Git.
2. Choose a language and obtain consent. Press **Listen**, allow microphone access and speak. Pause until the caption appears before pressing **Stop**. Press **Speak** to play your typed reply. This stops listening to avoid feedback. Press **Listen** again for the next turn.

### Caption tools

With a server key configured, try the Hindi sample conversation or use a live caption. Select a second language and click **Translate** to see [Sarvam Translate](https://docs.sarvam.ai/api-reference/text/translate-text) alongside the original. Click **Suggest reply** to request a short [Sarvam 105B Conversations](https://docs.sarvam.ai/api/token-factory/chat-completions) draft in the caption language. Review it, then select **Use draft** to edit it before choosing **Show text** or **Speak**. Use the same conversation language as the caption and an empty composer to insert a draft.

Translation and drafting send the selected caption (up to 400 characters) and language settings to Sarvam. **Check for commitments** optionally sends just the suggested draft to [Sarvam Prism](https://docs.sarvam.ai/api/token-factory/decisions-api). A score of 0.5 or higher flags possible consent or promises. This heuristic can miss commitments and does not cover later edits. Suggestions can be wrong and are never spoken automatically. Requests may use API credits. The hosted device demo has these server features disabled.

## Privacy and limitations

Local development and production scripts bind to loopback. The public Vercel demo runs in device mode. Text displayed with **Show text** stays in the tab. When a Sarvam key is configured, voice features send microphone phrases to [Saaras](https://docs.sarvam.ai/api-reference/speech-to-text/transcribe) and typed speech requests to [Bulbul](https://docs.sarvam.ai/api-reference/text-to-speech/convert) through a local server. These requests can consume credits. The app does not save recordings or transcripts to disk. **Clear** removes the conversation and draft. Stopping capture cancels pending captions, including the current unfinished phrase.

Captions use 16 kHz mono WAV segments after about half a second of quiet or eight seconds of speech. Background noise can affect the pause detector. The app uses a stock voice. There is no phone connection or voice cloning in this version.

## Verification

Run `pnpm check` for formatting, strict type checking, and route handler, mocked API, microphone segmentation, WAV and G.711 μ-law tests. The 8 kHz tests cover audio formatting only. Live speech quality and phone interoperability require separate testing.

## Development

- `src/app` contains the conversation screen, layout, styles and API routes.
- `src/client` handles microphone access, speech playback and icons.
- `src/lib` contains the typed language catalog and PCM audio helpers.
- `src/server` validates requests and calls Sarvam. Keep API keys server-side.
- `worklet/mic.ts` runs on the audio thread. The dev, test and build commands compile it into an ignored browser asset. Run `pnpm worklet` after changing it during development.
- `pnpm build` followed by `pnpm start` runs the optimized app locally.
- `pnpm format` formats the TypeScript and CSS. GitHub Actions checks formatting, types, tests and the production build.
