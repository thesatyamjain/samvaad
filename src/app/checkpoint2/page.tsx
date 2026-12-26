import type { Metadata } from "next";
import Link from "next/link";
import { Radio } from "lucide-react";
import DemoVideoPlayer from "@/components/DemoVideoPlayer";

export const metadata: Metadata = {
  title: "Samvaad — Checkpoint 2 (It's Alive!)",
  description:
    "Watch the 15-second live recording of Samvaad running on Sarvam AI for Checkpoint 2 of the Sarvam Year-End Hackathon.",
};

const CHECKPOINT2_VIDEO_ID = "dQBE_K5CKlI";

export default function Checkpoint2Page() {
  return (
    <div className="min-h-full flex flex-col">
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-paper)]">
        <div className="container py-3.5 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 no-underline group"
          >
            <div className="h-8 w-8 rounded-[var(--radius-part)] bg-[var(--color-accent)] flex items-center justify-center">
              <Radio className="h-4 w-4 text-white" strokeWidth={1.75} />
            </div>
            <span className="font-display text-[var(--text-lg)] font-medium text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors">
              Samvaad
            </span>
          </Link>
          <div className="flex items-center gap-2.5">
            <Link
              href="/demo"
              className="ribbon-btn inline-flex items-center text-xs"
            >
              Full Demo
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
              Samvaad — Checkpoint 2: It&apos;s Alive!
            </h1>
            <p className="text-xs text-[var(--color-muted)] mt-0.5">
              Beta Testers Track · Live Recording · 7 Sarvam AI Products
            </p>
          </div>

          <DemoVideoPlayer videoId={CHECKPOINT2_VIDEO_ID} />

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-muted)] pt-1">
            <span>
              Built with Sarvam 105B, Token Factory, Sarvam Prism, Saaras v3,
              Document AI, Sarvam Translate, and Sarvam&apos;s latest TTS model.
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
