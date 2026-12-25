import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Samvaad — 60-Second Demo",
  description:
    "Watch the 60-second walkthrough of Samvaad: Multilingual AI Audio Studio & Voice Lab built with Sarvam AI.",
};

const YOUTUBE_EMBED_URL = "https://www.youtube.com/embed/U21eWOWUH1E?rel=0";
const YOUTUBE_WATCH_URL = "https://youtu.be/U21eWOWUH1E";

export default function DemoPage() {
  return (
    <div className="min-h-full flex flex-col">
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-paper)]">
        <div className="container py-3.5 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="font-display text-[var(--text-lg)] font-medium text-[var(--color-ink)] no-underline hover:text-[var(--color-accent)]"
          >
            Samvaad
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/" className="ribbon-btn inline-flex items-center">
              Open Studio
            </Link>
          </div>
        </div>
      </header>

      <main className="container py-8 flex-1 flex flex-col items-center justify-center">
        <div className="w-full max-w-4xl ribbon-panel p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="font-display text-[var(--text-xl)] text-[var(--color-ink)]">
              Samvaad Demo
            </h1>
            <a
              href={YOUTUBE_WATCH_URL}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-mono-tech text-[var(--color-accent)] hover:underline"
            >
              Watch on YouTube
            </a>
          </div>

          <div className="ribbon-well overflow-hidden aspect-video bg-[var(--color-band)]">
            <iframe
              src={YOUTUBE_EMBED_URL}
              title="Samvaad 60-Second Demo"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="w-full h-full border-0"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-muted)] pt-1">
            <span>
              Built with Sarvam 105B, Token Factory, Sarvam Prism, Saaras v3,
              Sarvam Translate, and Sarvam&apos;s latest TTS model.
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
