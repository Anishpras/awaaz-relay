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

export const languageNames = {
  "hi-IN": "Hindi",
  "en-IN": "English",
  "ta-IN": "Tamil",
  "bn-IN": "Bengali",
  "mr-IN": "Marathi",
  "te-IN": "Telugu",
  "gu-IN": "Gujarati",
  "kn-IN": "Kannada",
  "ml-IN": "Malayalam",
  "pa-IN": "Punjabi",
  "od-IN": "Odia",
} as const satisfies Record<Locale, string>;
export const romanNames = {
  "hi-IN": "Hinglish",
  "en-IN": "English",
  "ta-IN": "Tanglish",
  "bn-IN": "Banglish",
  "mr-IN": "Roman Marathi",
  "te-IN": "Roman Telugu",
  "gu-IN": "Roman Gujarati",
  "kn-IN": "Roman Kannada",
  "ml-IN": "Manglish",
  "pa-IN": "Roman Punjabi",
  "od-IN": "Roman Odia",
} as const satisfies Record<Locale, string>;

export const romanPhrases = {
  "hi-IN": hinglish,
  "en-IN": phrases["en-IN"],
  "ta-IN": [
    "Aam",
    "Illai",
    "Oru nimidam",
    "Meendum sollungal",
    "Theneer venduma?",
    "Aam, konja nerathil.",
  ],
  "bn-IN": [
    "Hyan",
    "Na",
    "Ek minute",
    "Abar bolun",
    "Cha khabe?",
    "Hyan, ektu pore.",
  ],
  "mr-IN": [
    "Ho",
    "Nahi",
    "Ek minute",
    "Punha sanga",
    "Chaha ghenar ka?",
    "Ho, thodya velat.",
  ],
  "te-IN": [
    "Avunu",
    "Ledu",
    "Okka nimisham",
    "Malli cheppandi",
    "Tea tagutava?",
    "Avunu, kasepatlo.",
  ],
  "gu-IN": [
    "Ha",
    "Na",
    "Ek minute",
    "Fari kaho",
    "Cha pisho?",
    "Ha, thodi vaar ma.",
  ],
  "kn-IN": [
    "Houdu",
    "Illa",
    "Ondu nimisha",
    "Matte heli",
    "Chaha kuditeera?",
    "Houdu, swalpa samayada nantara.",
  ],
  "ml-IN": [
    "Athe",
    "Illa",
    "Oru minute",
    "Veendum parayoo",
    "Chaya veno?",
    "Venam, kurachu kazhinju.",
  ],
  "pa-IN": [
    "Haan",
    "Nahi",
    "Ikk mint",
    "Dubara kaho",
    "Chah peoge?",
    "Haan, thodi der baad.",
  ],
  "od-IN": [
    "Han",
    "Na",
    "Gotie minute",
    "Au thare kuhantu",
    "Cha piibe?",
    "Han, tikie pare.",
  ],
} as const satisfies Record<
  Locale,
  readonly [string, string, string, string, string, string]
>;

const nativeScript = {
  "hi-IN": /\p{Script=Devanagari}/u,
  "mr-IN": /\p{Script=Devanagari}/u,
  "ta-IN": /\p{Script=Tamil}/u,
  "te-IN": /\p{Script=Telugu}/u,
  "bn-IN": /\p{Script=Bengali}/u,
  "gu-IN": /\p{Script=Gujarati}/u,
  "kn-IN": /\p{Script=Kannada}/u,
  "ml-IN": /\p{Script=Malayalam}/u,
  "pa-IN": /\p{Script=Gurmukhi}/u,
  "od-IN": /\p{Script=Oriya}/u,
  "en-IN": /\p{Script=Latin}/u,
} satisfies Record<Locale, RegExp>;
export function hasNative(text: string, locale: Locale) {
  return nativeScript[locale].test(text);
}
export function needsConversion(text: string, locale: Locale) {
  return (
    locale !== "en-IN" &&
    /\p{Script=Latin}/u.test(text) &&
    !hasNative(text, locale)
  );
}
export function scriptTag(locale: Locale, roman: boolean) {
  const code = locale === "od-IN" ? "or-IN" : locale;
  return roman ? code.slice(0, 2) + "-Latn" : code;
}
