export class SampleError extends Error {}
export function microphoneError(error: unknown) {
  if (error instanceof SampleError) return error.message;
  switch (error instanceof Error ? error.name : "") {
    case "NotAllowedError":
      return "Microphone blocked. Allow microphone access in your browser’s site settings, then retry.";
    case "NotFoundError":
      return "No microphone found. Connect one and try again.";
    case "NotReadableError":
      return "Microphone unavailable. Close other apps using it and retry.";
    default:
      return "Couldn’t read this recording. Try another browser or use a typed reply.";
  }
}
export function validateRecording(samples: Float32Array) {
  if (samples.length < 160000)
    throw new SampleError(
      "Recording ended early. Keep this tab open for all 12 seconds.",
    );
  if (!samples.some((x) => Math.abs(x) > 0.025))
    throw new SampleError(
      "That was too quiet. Move closer to your microphone and try again.",
    );
}
