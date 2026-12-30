import Link from "next/link";
import {
  ArrowRight,
  Play,
  Mic2,
  Sliders,
  Languages,
  FileText,
  Headphones,
} from "lucide-react";
import SamvaadLogo from "@/components/SamvaadLogo";
import SamvaadMascots from "@/components/SamvaadMascots";
import { LANGUAGES } from "@/lib/presets";

const HOW_IT_WORKS = [
  {
    step: "1",
    title: "Share a topic or PDF",
    desc: "Type an idea, speak it aloud, or upload a PDF or study notes.",
    icon: FileText,
  },
  {
    step: "2",
    title: "Pick your language",
    desc: "Choose Hindi, Tamil, Telugu, Marathi, English, or 6 more Indian languages.",
    icon: Languages,
  },
  {
    step: "3",
    title: "Listen or download",
    desc: "Two expressive hosts discuss your topic. Play it right away or save the audio.",
    icon: Headphones,
  },
];

const USE_CASES = [
  {
    title: "Turn notes into audio",
    desc: "Great for students and busy readers. Upload a PDF or article and listen to the key ideas on the go.",
    href: "/studio",
    cta: "Create a podcast",
    icon: Mic2,
  },
  {
    title: "Try & compare voices",
    desc: "Hear how different Indian voices sound with laughter, whispers, and custom speed or pitch.",
    href: "/studio?tab=voicelab",
    cta: "Try voices",
    icon: Sliders,
  },
  {
    title: "11 Indian languages",
    desc: "Switch your podcast between Hindi, Tamil, Telugu, Kannada, Bengali, Marathi, Gujarati, Malayalam, Punjabi, Odia, and English in one click.",
    href: "/demo",
    cta: "Watch 1-min demo",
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
            <SamvaadLogo className="h-8 w-8 shrink-0" />
            <span className="font-display text-[var(--text-lg)] font-medium text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors">
              Samvaad
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/studio?tab=voicelab"
              className="hidden sm:inline-flex text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)] px-2 py-1"
            >
              Try Voices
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
              Create Podcast
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="container py-8 sm:py-20">
          <div className="max-w-3xl space-y-5 sm:space-y-6">
            <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-[var(--color-ink)] leading-[1.12]">
              Turn anything into a podcast in your language.
            </h1>

            <p className="text-base sm:text-lg text-[var(--color-muted)] leading-relaxed max-w-2xl">
              Type a topic, paste a news article link, speak an idea, or upload a
              PDF.{" "}
              <strong className="text-[var(--color-ink)] font-medium">Samvaad</strong>{" "}
              creates a natural two-person conversation you can listen to or
              download — in 11 Indian languages.
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
              <Link
                href="/studio"
                className="w-full sm:w-auto ribbon-btn ribbon-btn--primary min-h-[48px] inline-flex items-center justify-center gap-2 text-sm font-medium"
              >
                Create a Podcast
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
              <Link
                href="/demo"
                className="w-full sm:w-auto ribbon-btn min-h-[48px] inline-flex items-center justify-center gap-2 text-sm font-medium"
              >
                <Play className="h-4 w-4" strokeWidth={1.75} />
                Watch 1-Min Demo
              </Link>
            </div>

            <div className="pt-4 max-w-xl space-y-2">
              <p className="text-xs font-mono-tech text-[var(--color-muted)]">
                Meet your AI hosts — move your cursor or tap to say hi
              </p>
              <SamvaadMascots
                hostAName="Mohit"
                hostBName="Ritu"
                activeSpeaker={null}
                mode="idle"
              />
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="border-y border-[var(--color-rule)] bg-[var(--color-paper)]">
          <div className="container py-10 sm:py-12 space-y-6">
            <h2 className="font-display text-[var(--text-xl)] text-[var(--color-ink)]">
              How it works
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {HOW_IT_WORKS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="ribbon-panel p-5 space-y-2.5 flex flex-col"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono-tech text-[var(--color-accent)]">
                        Step {item.step}
                      </span>
                      <Icon
                        className="h-4 w-4 text-[var(--color-muted)]"
                        strokeWidth={1.75}
                      />
                    </div>
                    <p className="text-base font-medium text-[var(--color-ink)]">
                      {item.title}
                    </p>
                    <p className="text-sm text-[var(--color-muted)] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Use Cases */}
        <section className="container py-12 sm:py-16 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {USE_CASES.map((feat) => {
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
            <span className="text-xs text-[var(--color-muted)] mr-1">
              Available in:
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
          <span>Samvaad · Powered by Sarvam AI</span>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/studio" className="hover:text-[var(--color-accent)]">
              Create Podcast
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
