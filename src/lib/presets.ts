export interface LanguageOption {
  code: string;
  label: string;
  nativeLabel: string;
}

export interface SpeakerOption {
  id: string;
  name: string;
  role: string;
  category?: string;
}

export interface ExpressiveTagOption {
  tag: string;
  label: string;
  kind: "emotion" | "sound";
}

export interface StoryPreset {
  id: string;
  title: string;
  category: string;
  topic: string;
  tone: "engaging" | "debate" | "storytelling" | "educational";
}

export interface ScriptModelOption {
  id: string;
  label: string;
  provider: string;
}

export const SCRIPT_MODELS: ScriptModelOption[] = [
  { id: "sarvam-105b", label: "Sarvam 105B", provider: "Sarvam Flagship" },
  { id: "gemma4", label: "Gemma 4 31B", provider: "Token Factory" },
  { id: "qwen38-27b", label: "Qwen 3.8 27B", provider: "Token Factory" },
  { id: "glm5.3-flash", label: "GLM 5.3 Flash", provider: "Token Factory" },
  {
    id: "deepseekv4.1-flash-1214",
    label: "DeepSeek V4.1 Flash",
    provider: "Token Factory",
  },
];

export const LANGUAGES: LanguageOption[] = [
  { code: "hi-IN", label: "Hindi", nativeLabel: "हिन्दी" },
  { code: "en-IN", label: "English (India)", nativeLabel: "English" },
  { code: "ta-IN", label: "Tamil", nativeLabel: "தமிழ்" },
  { code: "te-IN", label: "Telugu", nativeLabel: "తెలుగు" },
  { code: "kn-IN", label: "Kannada", nativeLabel: "ಕನ್ನಡ" },
  { code: "bn-IN", label: "Bengali", nativeLabel: "বাংলা" },
  { code: "mr-IN", label: "Marathi", nativeLabel: "मराठी" },
  { code: "gu-IN", label: "Gujarati", nativeLabel: "ગુજરાતી" },
  { code: "ml-IN", label: "Malayalam", nativeLabel: "മലയാളം" },
  { code: "pa-IN", label: "Punjabi", nativeLabel: "ਪੰਜਾਬੀ" },
  { code: "od-IN", label: "Odia", nativeLabel: "ଓଡ଼ିଆ" },
];

export const SPEAKERS: SpeakerOption[] = [
  { id: "mohit_hi_conversational", name: "Mohit", role: "Conversational Hindi Host", category: "Podcast" },
  { id: "ritu_hi_conversation", name: "Ritu", role: "Expressive Hindi Co-Host", category: "Podcast" },
  { id: "shubh_enhi_companion", name: "Shubh", role: "Hinglish Companion", category: "Podcast" },
  { id: "aparna_en_companion", name: "Aparna", role: "Warm English Companion", category: "Podcast" },
  { id: "dev_en_conversational", name: "Dev", role: "English Podcast Host", category: "Podcast" },
  { id: "mukul_hi_suspense", name: "Mukul", role: "Suspense Narrator (Hindi)", category: "Story" },
  { id: "simran_hi_latenight", name: "Simran", role: "Soft / Late-Night (Hindi)", category: "Story" },
  { id: "gokul_ta_narration", name: "Gokul", role: "Tamil Narrator", category: "Regional" },
  { id: "kavitha_te_narration", name: "Kavitha", role: "Telugu Narrator", category: "Regional" },
  { id: "mrunal_mr_narration", name: "Mrunal", role: "Marathi Narrator", category: "Regional" },
  { id: "suchitra_kn_narration", name: "Suchitra", role: "Kannada Narrator", category: "Regional" },
  { id: "harpreet_pa_narration", name: "Harpreet", role: "Punjabi Narrator", category: "Regional" },
  { id: "bimal_bn_suspense", name: "Bimal", role: "Bengali Storyteller", category: "Regional" },
];

export const EXPRESSIVE_TAGS: ExpressiveTagOption[] = [
  { tag: "<happy>", label: "Happy", kind: "emotion" },
  { tag: "<sad>", label: "Sad", kind: "emotion" },
  { tag: "<angry>", label: "Angry", kind: "emotion" },
  { tag: "<fear>", label: "Suspense", kind: "emotion" },
  { tag: "<confused>", label: "Confused", kind: "emotion" },
  { tag: "<whisper>", label: "Whisper", kind: "emotion" },
  { tag: "<shout>", label: "Shout", kind: "emotion" },
  { tag: "[LAUGH]", label: "Laugh", kind: "sound" },
  { tag: "[SIGH]", label: "Sigh", kind: "sound" },
  { tag: "[CRY]", label: "Cry", kind: "sound" },
  { tag: "[COUGH]", label: "Cough", kind: "sound" },
];

export const STORY_PRESETS: StoryPreset[] = [
  {
    id: "upi-ai-boom",
    title: "India's Voice AI & UPI Moment",
    category: "Tech & India",
    tone: "engaging",
    topic:
      "How voice-first AI in Indian languages is doing for everyday computing what UPI did for payments—making technology accessible to a billion people without needing English.",
  },
  {
    id: "atomic-habits",
    title: "Why New Year Resolutions Fail (And How to Fix It)",
    category: "Productivity",
    tone: "debate",
    topic:
      "Two friends debate why 80% of New Year resolutions fail by February, and how tiny 5-minute daily habits beat massive willpower goals.",
  },
  {
    id: "space-isro",
    title: "ISRO's Frugal Engineering Magic",
    category: "Science",
    tone: "storytelling",
    topic:
      "The inspiring story of how Indian space scientists built world-class lunar and solar missions on a fraction of global budgets through clever engineering.",
  },
];

export interface LabStressPreset {
  id: string;
  label: string;
  languageCode: string;
  text: string;
}

export const LAB_STRESS_PRESETS: LabStressPreset[] = [
  {
    id: "hinglish-codemix",
    label: "Hinglish Code-Mix",
    languageCode: "hi-IN",
    text: "Yaar, kal subah 9:30 AM ko Bengaluru airport se flight hai, par traffic aur Metro schedule dekh kar lagta hai cab 7 baje book karni padegi!",
  },
  {
    id: "currency-acronyms",
    label: "Currency & Acronyms",
    languageCode: "en-IN",
    text: "Under RBI and NPCI guidelines, UPI Lite transactions up to ₹1,000 settle instantly, while ISRO's ₹615 crore Chandrayaan-3 budget amazed global analysts.",
  },
  {
    id: "emotion-prosody",
    label: "Emotion & Prosody",
    languageCode: "hi-IN",
    text: "<whisper>Kya tumne woh aawaz suni? <fear>Kamre ke bahar koi khada hai... <happy>[LAUGH] Arre, woh toh bas hamara delivery wala bhaiya hai!",
  },
  {
    id: "tamil-acronyms",
    label: "Tamil + Acronyms",
    languageCode: "ta-IN",
    text: "சென்னை IIT மற்றும் ISRO இணைந்து ₹250 கோடி மதிப்பிலான AI மற்றும் 5G செயற்கைக்கோள் திட்டத்தை இன்று தொடங்கியுள்ளன.",
  },
  {
    id: "marathi-twister",
    label: "Marathi Tongue-Twister",
    languageCode: "mr-IN",
    text: "काकांनी काकींच्या कपाटातून कच्च्या कैऱ्या काढल्या आणि ₹50 किलो दराने कोकणातून आणलेला आंबा सर्वांना वाटला.",
  },
];

