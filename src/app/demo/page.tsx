import type { Metadata } from "next";
import Link from "next/link";
import SamvaadLogo from "@/components/SamvaadLogo";
import DemoVideoPlayer from "@/components/DemoVideoPlayer";

export const metadata: Metadata = {
  title: "Samvaad — 60-Second Demo",
  description:
    "Watch the 60-second walkthrough of Samvaad: Multilingual AI Audio Studio & Voice Lab built with Sarvam AI.",
};

const DEMO_VIDEO_ID = "U21eWOWUH1E";

export default function DemoPage() {
  return (
    <div className="min-h-full flex flex-col">
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-paper)]">
        <div className="container py-3.5 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 no-underline group"
          >
            <SamvaadLogo className="h-8 w-8 shrink-0" />
            <span className="font-display text-[var(--text-lg)] font-medium text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors">
              Samvaad
            </span>
          </Link>
          <div className="flex items-center gap-2.5">
            <Link
              href="/studio?tab=voicelab"
              className="ribbon-btn inline-flex items-center text-xs"
            >
              Voice Lab
            </Link>
            <Link
              href="/studio"
              className="ribbon-btn ribbon-btn--primary inline-flex items-center text-xs"
            >
              Open Studio
            </Link>
          </div>
        </div>
      </header>

      <main className="container py-8 flex-1 flex flex-col items-center justify-center">
        <div className="w-full max-w-4xl ribbon-panel p-4 sm:p-6 space-y-4">
          <div>
            <h1 className="font-display text-[var(--text-xl)] text-[var(--color-ink)]">
              Samvaad — 60-Second Demo
            </h1>
            <p className="text-xs text-[var(--color-muted)] mt-0.5">
              Beta Testers Track · 10 Sarvam AI Products · 11 Indian Languages
            </p>
          </div>

          <DemoVideoPlayer videoId={DEMO_VIDEO_ID} />

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-muted)] pt-1">
            <span>
              Built with Sarvam 105B, Token Factory, Sarvam Prism, Saaras v3,
              Sarvam Dictate, Document AI, Sarvam Translate, Instant Voice Cloning,
              and Sarvam&apos;s latest TTS model.
            </span>
            <a
              href="https://github.com/thesatyamjain/samvaad"
              target="_blank"
              rel="noreferrer"
              className="font-mono-tech text-[var(--color-ink-2)] hover:text-[var(--color-accent)]"
            >
              github.com/thesatyamjain/samvaad
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
