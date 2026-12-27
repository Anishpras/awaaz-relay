import { speak } from "../src/client/speech";
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { wav, mulaw } from "../src/lib/audio";
test("8 kHz WAV header and G.711 μ-law reference samples", () => {
  const header = new DataView(wav(new Float32Array(8000), 8000));
  assert.equal(header.getUint32(24, true), 8000);
  assert.equal(header.getUint32(40, true), 16000);
  assert.deepEqual(
    [...mulaw([-32768, -1000, 0, 1000, 32767])],
    [0, 78, 255, 206, 128],
  );
});
test("mic skips silence, splits on pauses and bounds continuous speech", async () => {
  type Processor = {
    process(input: Float32Array[][]): boolean;
    port: { postMessage: (samples: Float32Array) => void };
  };
  let processor!: Processor;
  const messages: number[] = [];
  runInNewContext(await readFile("public/mic.js", "utf8"), {
    sampleRate: 16000,
    AudioWorkletProcessor: class {},
    registerProcessor: (_: string, Processor: new () => Processor) => {
      processor = new Processor();
    },
  });
  processor.port = { postMessage: (samples) => messages.push(samples.length) };
  const feed = (count: number, level: number) => {
    for (let i = 0; i < count; i++)
      processor.process([[new Float32Array(128).fill(level)]]);
  };
  feed(200, 0);
  assert.deepEqual(messages, []);
  feed(10, 0.2);
  feed(70, 0);
  assert.equal(messages.length, 1);
  feed(1000, 0.2);
  assert.equal(messages[1], 128000);
});

test("speech failures do not switch providers or speak locally", async (t) => {
  const fetchMock = t.mock.method(
    globalThis,
    "fetch",
    async (path: string, init: RequestInit) => {
      assert.equal(path, "/api/speak");
      assert.equal(init.body, "Hello");
      return Response.json({ error: "unavailable" }, { status: 503 });
    },
  );
  await assert.rejects(
    speak("Hello", "en-IN", new AbortController().signal),
    /Speech request failed/,
  );
  assert.equal(fetchMock.mock.calls.length, 1);
});
