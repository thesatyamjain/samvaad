import Link from "next/link";
import {
  Radio,
  ArrowRight,
  Play,
  Mic2,
  Sliders,
  Languages,
  FileUp,
  Sparkles,
  CheckCircle2,
  Volume2,
} from "lucide-react";
import { LANGUAGES } from "@/lib/presets";

const PIPELINE_STEPS = [
  {
    step: "01",
    label: "Input",
    products: "Saaras v3 · Document AI",
    desc: "Speak a prompt in any Indian language or upload a PDF, scan, or notes.",
    icon: FileUp,
  },
  {
    step: "02",
    label: "Script",
    products: "Sarvam 105B · Token Factory",
    desc: "Generate emotion-tagged two-host dialogues or compare open-weight writers.",
    icon: Sparkles,
  },
  {
    step: "03",
    label: "Evaluate",
    products: "Sarvam Prism",
    desc: "Calibrated Decisions API scores naturalness %, quality, and episode vibe.",
    icon: CheckCircle2,
  },
  {
    step: "04",
    label: "Localize & Voice",
    products: "Sarvam Translate · Latest TTS",
    desc: "Translate across 11 languages, synthesize expressive audio, and export .wav.",
    icon: Volume2,
  },
];

const FEATURES = [
  {
    title: "Two-Host Audio Studio",
    desc: "Turn topics, voice notes, or PDFs into natural conversations with Director Mode inline editing, a live Transport Deck, and 1-click full-episode .wav export.",
    href: "/studio",
    cta: "Open Studio",
    icon: Mic2,
  },
  {
    title: "Voice Lab (Beta Eval)",
    desc: "Stress-test persona voices side-by-side (Take A vs Take B) with inline emotion tags, sound cues, pace & pitch faders, and request_id feedback notes.",
    href: "/studio?tab=voicelab",
    cta: "Open Voice Lab",
    icon: Sliders,
  },
  {
    title: "Built for 11 Indian Languages",
    desc: "Instant one-click translation and native-script synthesis across Hindi, English (India), Tamil, Telugu, Kannada, Bengali, Marathi, Gujarati, Malayalam, Punjabi, and Odia.",
    href: "/demo",
    cta: "Watch 60s Demo",
    icon: Languages,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-full flex flex-col">
      {/* Header */}
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-paper)]">
        <div className="container py-3.5 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 no-underline group">
            <div className="h-8 w-8 rounded-[var(--radius-part)] bg-[var(--color-accent)] flex items-center justify-center">
              <Radio className="h-4 w-4 text-white" strokeWidth={1.75} />
            </div>
            <span className="font-display text-[var(--text-lg)] font-medium text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors">
              Samvaad
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/studio?tab=voicelab"
              className="hidden sm:inline-flex text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)] px-2 py-1"
            >
              Voice Lab
            </Link>
            <Link
              href="/demo"
              className="text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)] px-2 py-1"
            >
              Demo
            </Link>
            <Link
              href="/studio"
              className="ribbon-btn ribbon-btn--primary min-h-[40px] inline-flex items-center gap-1.5 text-xs"
            >
              Open Studio
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="container py-12 sm:py-20">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--color-rule)] bg-[var(--color-paper)] text-xs font-mono-tech text-[var(--color-accent)]">
              <span>Beta Testers Track</span>
              <span className="text-[var(--color-muted)]">·</span>
              <span>7 Sarvam AI Products</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-[var(--color-ink)] leading-[1.12]">
              Expressive Indian-language audio, not flat robotic TTS.
            </h1>

            <p className="text-base sm:text-lg text-[var(--color-muted)] leading-relaxed max-w-2xl">
              <strong className="text-[var(--color-ink)] font-medium">Samvaad</strong>{" "}
              turns any spoken prompt, topic, or PDF into a natural two-host
              dialogue across 11 Indian languages — paired with a side-by-side
              Voice Lab powered by Sarvam&apos;s latest TTS model.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/studio"
                className="ribbon-btn ribbon-btn--primary min-h-[48px] inline-flex items-center gap-2 text-sm font-medium"
              >
                Open Studio
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
              <Link
                href="/demo"
                className="ribbon-btn min-h-[48px] inline-flex items-center gap-2 text-sm font-medium"
              >
                <Play className="h-4 w-4" strokeWidth={1.75} />
                Watch 60s Demo
              </Link>
            </div>
          </div>
        </section>

        {/* Pipeline Strip */}
        <section className="border-y border-[var(--color-rule)] bg-[var(--color-paper)]">
          <div className="container py-10 sm:py-12 space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-[var(--text-xl)] text-[var(--color-ink)]">
                Sarvam AI is the entire engine
              </h2>
              <span className="text-xs font-mono-tech text-[var(--color-muted)]">
                End-to-end 7-product pipeline
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {PIPELINE_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="ribbon-panel p-4 space-y-2.5 flex flex-col"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono-tech text-[var(--color-accent)]">
                        {item.step} / {item.label}
                      </span>
                      <Icon
                        className="h-4 w-4 text-[var(--color-muted)]"
                        strokeWidth={1.75}
                      />
                    </div>
                    <p className="text-sm font-medium text-[var(--color-ink)]">
                      {item.products}
                    </p>
                    <p className="text-xs text-[var(--color-muted)] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Feature Cards */}
        <section className="container py-12 sm:py-16 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <article
                  key={feat.title}
                  className="ribbon-panel p-5 sm:p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="h-9 w-9 rounded-[var(--radius-part)] border border-[var(--color-rule)] bg-[var(--color-paper)] flex items-center justify-center">
                      <Icon
                        className="h-4 w-4 text-[var(--color-accent)]"
                        strokeWidth={1.75}
                      />
                    </div>
                    <h3 className="font-display text-[var(--text-lg)] text-[var(--color-ink)]">
                      {feat.title}
                    </h3>
                    <p className="text-sm text-[var(--color-muted)] leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>

                  <Link
                    href={feat.href}
                    className="text-xs font-medium text-[var(--color-accent)] hover:underline inline-flex items-center gap-1"
                  >
                    {feat.cta}
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Link>
                </article>
              );
            })}
          </div>

          {/* Languages Pill Bar */}
          <div className="pt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono-tech text-[var(--color-muted)] mr-1">
              Languages:
            </span>
            {LANGUAGES.map((l) => (
              <span
                key={l.code}
                className="text-xs px-2.5 py-1 rounded-[var(--radius-part)] border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink-2)]"
              >
                {l.nativeLabel}
              </span>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--color-rule)] bg-[var(--color-paper)]">
        <div className="container py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--color-muted)]">
          <span>
            Samvaad · Built for the Sarvam AI Year-End Hackathon (Dec 25–30,
            2026)
          </span>
          <div className="flex flex-wrap items-center gap-4 font-mono-tech">
            <Link href="/studio" className="hover:text-[var(--color-accent)]">
              Studio
            </Link>
            <Link href="/demo" className="hover:text-[var(--color-accent)]">
              Demo
            </Link>
            <Link
              href="/checkpoint2"
              className="hover:text-[var(--color-accent)]"
            >
              Checkpoint 2
            </Link>
            <a
              href="https://github.com/thesatyamjain/samvaad"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[var(--color-accent)]"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
