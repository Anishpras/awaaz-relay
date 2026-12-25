// Mono signed 16-bit little-endian PCM in a WAV container.
export function wav(samples: Float32Array | readonly number[], rate = 16000) {
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2));
  function tag(offset: number, word: string) {
    for (let i = 0; i < word.length; i++)
      view.setUint8(offset + i, word.charCodeAt(i));
  }
  tag(0, "RIFF");
  tag(8, "WAVE");
  tag(12, "fmt ");
  tag(36, "data");
  for (const [offset, value] of [
    [4, view.byteLength - 8],
    [16, 16],
    [24, rate],
    [28, rate * 2],
    [40, samples.length * 2],
  ] as const) {
    view.setUint32(offset, value, true);
  }
  for (const [offset, value] of [
    [20, 1],
    [22, 1],
    [32, 2],
    [34, 16],
  ] as const)
    view.setUint16(offset, value, true);
  samples.forEach((s, i) =>
    view.setInt16(
      44 + 2 * i,
      Math.round(Math.max(-1, Math.min(1, s)) * 32767),
      true,
    ),
  );
  return view.buffer;
}

// G.711 μ-law for an 8 kHz telephone stream.
export function mulaw(pcm: ArrayLike<number>) {
  return Uint8Array.from(pcm, (sample) => {
    const biased = Math.min(32635, Math.abs(sample)) + 132;
    const segment = Math.floor(Math.log2(biased)) - 7;
    return (
      ((segment << 4) | ((biased >> (segment + 3)) & 15)) ^
      (sample < 0 ? 127 : 255)
    );
  });
}

// Never implicitly send a reply to a network-backed browser voice.
export function deviceVoice<
  T extends Pick<SpeechSynthesisVoice, "lang" | "localService">,
>(voices: readonly T[], locale: string) {
  const normalize = (tag: string) => tag.replaceAll("_", "-").toLowerCase();
  const target = normalize(locale === "od-IN" ? "or-IN" : locale);
  const local = voices.filter((v) => v.localService);
  return (
    local.find((v) => normalize(v.lang) === target) ??
    local.find((v) => normalize(v.lang).split("-")[0] === target.split("-")[0])
  );
}
