declare const sampleRate: number;
declare class AudioWorkletProcessor {
  readonly port: MessagePort;
}
declare function registerProcessor(
  name: string,
  processor: typeof AudioWorkletProcessor,
): void;
// Split on pauses and bound both silence and continuous speech.
class Phrases extends AudioWorkletProcessor {
  buffer = new Float32Array(sampleRate * 8);
  used = 0;
  quiet = 0;
  voiced = false;
  process([channels]: Float32Array[][]) {
    const block = channels?.[0];
    if (!block) return true;
    const loud = block.some((s) => Math.abs(s) > 0.035);
    this.voiced ||= loud;
    this.quiet = loud ? 0 : this.quiet + block.length;
    this.buffer.set(block, this.used);
    this.used += block.length;
    if (
      this.used + block.length > this.buffer.length ||
      this.quiet > sampleRate * 0.55
    ) {
      if (this.voiced) this.port.postMessage(this.buffer.slice(0, this.used));
      this.used = this.quiet = 0;
      this.voiced = false;
    }
    return true;
  }
}
registerProcessor("phrases", Phrases);
