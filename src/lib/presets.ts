export interface LanguageOption {
  code: string;
  label: string;
  nativeLabel: string;
}

export interface SpeakerOption {
  id: string;
  name: string;
  role: string;
}

export interface StoryPreset {
  id: string;
  title: string;
  category: string;
  topic: string;
  tone: "engaging" | "debate" | "storytelling" | "educational";
}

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
];

export const SPEAKERS: SpeakerOption[] = [
  { id: "shubh", name: "Shubh", role: "Warm Male Host" },
  { id: "ritu", name: "Ritu", role: "Expressive Female Co-Host" },
  { id: "amit", name: "Amit", role: "Crisp Male Analyst" },
  { id: "kavya", name: "Kavya", role: "Storyteller Female" },
  { id: "sumit", name: "Sumit", role: "Energetic Male" },
  { id: "priya", name: "Priya", role: "Conversational Female" },
  { id: "pooja", name: "Pooja", role: "Calm Narrator Female" },
  { id: "neha", name: "Neha", role: "Upbeat Female" },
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
