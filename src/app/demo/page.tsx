import type { Metadata } from "next";
import Link from "next/link";
import { Radio } from "lucide-react";

export const metadata: Metadata = {
  title: "Samvaad — 60-Second Demo",
  description:
    "Watch the 60-second walkthrough of Samvaad: Multilingual AI Audio Studio & Voice Lab built with Sarvam AI.",
};

const DEFAULT_EMBED_URL =
  "https://www.youtube-nocookie.com/embed/U21eWOWUH1E?rel=0&modestbranding=1";

function isDirectVideoUrl(url: string): boolean {
  return /\.(mp4|webm|mov)(\?.*)?$/i.test(url) || url.startsWith("/");
}

export default function DemoPage() {
  const configuredUrl = process.env.NEXT_PUBLIC_DEMO_VIDEO_URL?.trim() || "";
  const useNativeVideo = configuredUrl ? isDirectVideoUrl(configuredUrl) : false;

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
              href="/?tab=voicelab"
              className="ribbon-btn inline-flex items-center text-xs"
            >
              Voice Lab
            </Link>
            <Link
              href="/"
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
              Beta Testers Track · 7 Sarvam AI Products · 11 Indian Languages
            </p>
          </div>

          <div className="relative w-full aspect-video rounded-[var(--radius-part)] overflow-hidden border border-[var(--color-rule)] bg-black">
            {useNativeVideo ? (
              <video
                src={configuredUrl}
                controls
                playsInline
                preload="metadata"
                className="absolute inset-0 w-full h-full object-contain bg-black"
              />
            ) : (
              <iframe
                src={configuredUrl || DEFAULT_EMBED_URL}
                title="Samvaad 60-Second Demo"
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="absolute inset-0 w-full h-full border-0"
              />
            )}
          </div>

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
