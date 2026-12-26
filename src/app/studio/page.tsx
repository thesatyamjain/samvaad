import type { Metadata } from "next";
import SamvaadStudio from "@/components/SamvaadStudio";

export const metadata: Metadata = {
  title: "Samvaad Studio — Multilingual AI Audio & Voice Lab",
  description:
    "Create expressive two-host Indian-language audio dialogues, translate across 11 languages, export WAV episodes, and evaluate voices with Sarvam AI.",
};

export default function StudioPage() {
  return <SamvaadStudio />;
}
