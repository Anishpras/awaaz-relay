export const voices = {
  shubh: "Shubh · Male",
  priya: "Priya · Female",
  neha: "Neha · Female",
  aditya: "Aditya · Male",
};
export type Voice = keyof typeof voices;
export function isVoice(x: unknown): x is Voice {
  return typeof x === "string" && Object.hasOwn(voices, x);
}
export const profileKey = "awaaz.profile.v1";
export const initial = { name: "", gender: "", voice: "shubh" as Voice };
export function readProfile(raw: string | null): typeof initial | null {
  try {
    const data = JSON.parse(raw ?? "null");
    if (
      data &&
      typeof data.name === "string" &&
      data.name.length <= 40 &&
      ["", "Female", "Male"].includes(data.gender) &&
      isVoice(data.voice)
    )
      return { name: data.name, gender: data.gender, voice: data.voice };
  } catch {}
  return null;
}
