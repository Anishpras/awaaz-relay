export const languages = {
  "hi-IN": "हिन्दी",
  "en-IN": "English",
  "ta-IN": "தமிழ்",
  "bn-IN": "বাংলা",
  "mr-IN": "मराठी",
  "te-IN": "తెలుగు",
} as const;
export type Locale = keyof typeof languages;
export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && Object.hasOwn(languages, value);
}
export const phrases = {
  "hi-IN": [
    "हाँ",
    "नहीं",
    "एक मिनट",
    "फिर से कहिए",
    "चाय पियोगे?",
    "हाँ, थोड़ी देर में।",
  ],
  "en-IN": [
    "Yes",
    "No",
    "One moment",
    "Please repeat",
    "Would you like some tea?",
    "Yes, in a minute.",
  ],
  "ta-IN": [
    "ஆம்",
    "இல்லை",
    "ஒரு நிமிடம்",
    "மீண்டும் சொல்லுங்கள்",
    "தேநீர் வேண்டுமா?",
    "ஆம், கொஞ்ச நேரத்தில்.",
  ],
  "bn-IN": ["হ্যাঁ", "না", "এক মিনিট", "আবার বলুন", "চা খাবে?", "হ্যাঁ, একটু পরে।"],
  "mr-IN": [
    "हो",
    "नाही",
    "एक मिनिट",
    "पुन्हा सांगा",
    "चहा घेणार का?",
    "हो, थोड्या वेळाने.",
  ],
  "te-IN": [
    "అవును",
    "లేదు",
    "ఒక్క నిమిషం",
    "మళ్ళీ చెప్పండి",
    "టీ తాగుతావా?",
    "అవును, కాసేపట్లో.",
  ],
} as const satisfies Record<
  Locale,
  readonly [string, string, string, string, string, string]
>;
