export const languages = {
  "hi-IN": "हिन्दी",
  "en-IN": "English",
  "ta-IN": "தமிழ்",
  "bn-IN": "বাংলা",
  "mr-IN": "मराठी",
  "te-IN": "తెలుగు",
  "gu-IN": "ગુજરાતી",
  "kn-IN": "ಕನ್ನಡ",
  "ml-IN": "മലയാളം",
  "pa-IN": "ਪੰਜਾਬੀ",
  "od-IN": "ଓଡ଼ିଆ",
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
  "gu-IN": ["હા", "ના", "એક મિનિટ", "ફરી કહો", "ચા પીશો?", "હા, થોડી વારમાં."],
  "kn-IN": [
    "ಹೌದು",
    "ಇಲ್ಲ",
    "ಒಂದು ನಿಮಿಷ",
    "ಮತ್ತೆ ಹೇಳಿ",
    "ಚಹಾ ಕುಡಿಯುತ್ತೀರಾ?",
    "ಹೌದು, ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ.",
  ],
  "ml-IN": [
    "അതെ",
    "ഇല്ല",
    "ഒരു നിമിഷം",
    "വീണ്ടും പറയൂ",
    "ചായ വേണോ?",
    "വേണം, കുറച്ചു കഴിഞ്ഞ്.",
  ],
  "pa-IN": [
    "ਹਾਂ",
    "ਨਹੀਂ",
    "ਇੱਕ ਮਿੰਟ",
    "ਦੁਬਾਰਾ ਕਹੋ",
    "ਚਾਹ ਪੀਓਗੇ?",
    "ਹਾਂ, ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ।",
  ],
  "od-IN": ["ହଁ", "ନା", "ଗୋଟିଏ ମିନିଟ୍", "ଆଉ ଥରେ କୁହନ୍ତୁ", "ଚା ପିଇବେ କି?", "ହଁ, ଟିକିଏ ପରେ।"],
} as const satisfies Record<
  Locale,
  readonly [string, string, string, string, string, string]
>;

export const hinglish = [
  "Haan",
  "Nahi",
  "Ek minute",
  "Phir se kahiye",
  "Chai piyoge?",
  "Haan, thodi der mein.",
] as const;
