"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Play,
  Square,
  Radio,
  Sparkles,
  Languages,
  Download,
  Loader2,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import type { DialogueTurn, PrismEvaluation } from "@/lib/sarvam";
import { mergeWavBase64Clips } from "@/lib/audio";

interface DemoTurn extends DialogueTurn {
  audioBase64?: string;
}

const DEMO_TOPIC =
  "Two friends in Mumbai talk about how voice AI in Hindi and regional languages is making technology effortless for their parents—with genuine warmth and laughter.";

export default function DemoPage() {
  const [turns, setTurns] = useState<DemoTurn[]>([]);
  const [prism, setPrism] = useState<PrismEvaluation | null>(null);
  const [languageCode, setLanguageCode] = useState("hi-IN");
  const [step, setStep] = useState<
    "idle" | "scripting" | "voicing" | "playing" | "ready"
  >("idle");
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopRef = useRef(false);

  useEffect(() => {
    return () => {
      stopRef.current = true;
      audioRef.current?.pause();
    };
  }, []);

  const stopPlayback = () => {
    stopRef.current = true;
    audioRef.current?.pause();
    audioRef.current = null;
    setActiveIdx(null);
    if (turns.length) setStep("ready");
    else setStep("idle");
  };

  const playBase64 = (b64: string) =>
    new Promise<void>((resolve, reject) => {
      const audio = new Audio(`data:audio/wav;base64,${b64}`);
      audioRef.current = audio;
      audio.onended = () => resolve();
      audio.onerror = () => reject(new Error("Audio playback failed"));
      audio.play().catch(reject);
    });

  const runLiveDemo = async (targetLang = languageCode) => {
    stopRef.current = false;
    audioRef.current?.pause();
    setError(null);
    setPrism(null);
    setStep("scripting");

    try {
      const scriptRes = await fetch("/api/generate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: DEMO_TOPIC,
          languageCode: targetLang,
          tone: "engaging",
          hostAName: "Mohit",
          hostBName: "Ritu",
          turns: 4,
          model: "sarvam-105b",
        }),
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const scriptData = (await scriptRes.json()) as Record<string, any>;
      if (!scriptRes.ok) {
        throw new Error(scriptData.error || "Script generation failed");
      }

      const generated: DemoTurn[] = scriptData.dialogue;
      setTurns(generated);

      // Fire Sarvam Prism evaluation in parallel
      fetch("/api/evaluate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dialogue: generated }),
      })
        .then((r) => r.json() as Promise<PrismEvaluation>)
        .then((d) => {
          if (d?.naturalness !== undefined) setPrism(d);
        })
        .catch(() => {});

      setStep("voicing");
      const voiced = [...generated];
      for (let i = 0; i < voiced.length; i++) {
        if (stopRef.current) break;
        const speaker =
          voiced[i].speaker === "B"
            ? "ritu_hi_conversation"
            : "mohit_hi_conversational";
        const ttsRes = await fetch("/api/synthesize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: voiced[i].text,
            languageCode: targetLang,
            speaker,
            pace: 1.0,
          }),
        });
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const ttsData = (await ttsRes.json()) as Record<string, any>;
        if (!ttsRes.ok) throw new Error(ttsData.error || "TTS synthesis failed");
        voiced[i] = { ...voiced[i], audioBase64: ttsData.audioBase64 };
        setTurns([...voiced]);

        if (stopRef.current) break;
        setStep("playing");
        setActiveIdx(i);
        await playBase64(ttsData.audioBase64);
      }

      if (!stopRef.current) {
        setActiveIdx(null);
        setStep("ready");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Demo run failed");
      setStep("idle");
      setActiveIdx(null);
    }
  };

  const handleReplayAll = async () => {
    if (!turns.length) return;
    stopRef.current = false;
    setStep("playing");
    try {
      for (let i = 0; i < turns.length; i++) {
        if (stopRef.current) break;
        if (turns[i].audioBase64) {
          setActiveIdx(i);
          await playBase64(turns[i].audioBase64!);
        }
      }
    } finally {
      setActiveIdx(null);
      setStep("ready");
    }
  };

  const handleExportWav = () => {
    const clips = turns
      .map((t) => t.audioBase64)
      .filter((x): x is string => Boolean(x));
    if (!clips.length) return;
    const blob = mergeWavBase64Clips(clips);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `samvaad-demo-${languageCode.toLowerCase()}.wav`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-full flex flex-col">
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-paper)]">
        <div className="container py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-[var(--radius-part)] bg-[var(--color-accent)] flex items-center justify-center">
              <Radio className="h-4 w-4 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="font-display text-[var(--text-lg)] font-medium text-[var(--color-ink)]">
                Samvaad — Interactive Demo
              </h1>
              <p className="text-xs text-[var(--color-muted)]">
                1-Click Live Showcase · Beta Testers Track
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="ribbon-btn inline-flex items-center gap-2 text-xs font-medium"
          >
            Open Full Studio
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        </div>
      </header>

      <main className="container py-8 flex-1 space-y-6">
        <section className="ribbon-panel p-5 sm:p-7 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-tech uppercase tracking-wider text-[var(--color-accent)]">
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
                6 Sarvam AI Products · 11 Indian Languages
              </span>
              <h2 className="font-display text-[var(--text-2xl)] text-[var(--color-ink)]">
                Hear expressive two-host Indian audio in one click
              </h2>
              <p className="text-sm text-[var(--color-muted)]">
                Runs live on <strong>Sarvam 105B</strong>,{" "}
                <strong>Sarvam Prism</strong>,{" "}
                <strong>Sarvam Translate</strong>, and{" "}
                <strong>Sarvam&apos;s latest TTS model</strong>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {step === "playing" || step === "voicing" || step === "scripting" ? (
                <button
                  type="button"
                  onClick={stopPlayback}
                  className="ribbon-btn border-[var(--color-error)] bg-[var(--color-error-soft)] text-[var(--color-ink)] min-h-[46px] inline-flex items-center gap-2 cursor-pointer"
                >
                  <Square className="h-4 w-4 text-[var(--color-error)]" strokeWidth={1.75} />
                  Stop Demo
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => runLiveDemo(languageCode)}
                  className="ribbon-btn ribbon-btn--primary min-h-[46px] inline-flex items-center gap-2 cursor-pointer"
                >
                  <Play className="h-4 w-4" strokeWidth={1.75} />
                  {turns.length ? "Generate Fresh Demo" : "Run 1-Click Live Demo"}
                </button>
              )}

              {step === "ready" && (
                <>
                  <button
                    type="button"
                    onClick={handleReplayAll}
                    className="ribbon-btn min-h-[46px] inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Replay
                  </button>
                  <button
                    type="button"
                    onClick={handleExportWav}
                    className="ribbon-btn min-h-[46px] inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Export WAV
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Language quick pills */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--color-rule)]">
            <span className="text-xs text-[var(--color-muted)] inline-flex items-center gap-1.5 mr-1">
              <Languages className="h-3.5 w-3.5" strokeWidth={1.75} />
              Demo Language:
            </span>
            {[
              { code: "hi-IN", label: "Hindi" },
              { code: "en-IN", label: "English (India)" },
              { code: "ta-IN", label: "Tamil" },
              { code: "te-IN", label: "Telugu" },
              { code: "mr-IN", label: "Marathi" },
            ].map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLanguageCode(l.code)}
                className={`text-xs px-3 py-1.5 rounded-[var(--radius-part)] border cursor-pointer ${
                  languageCode === l.code
                    ? "bg-[var(--color-accent-soft)] border-[var(--color-accent)] text-[var(--color-ink)]"
                    : "bg-[var(--color-paper)] border-[var(--color-rule)] text-[var(--color-muted)]"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="p-3 rounded-[var(--radius-part)] border border-[var(--color-error)] bg-[var(--color-error-soft)] text-sm text-[var(--color-ink)] flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-[var(--color-error)] shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Live Pipeline Status */}
          {step !== "idle" && (
            <div className="p-3.5 rounded-[var(--radius-part)] bg-[var(--color-paper)] border border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                {step === "ready" ? (
                  <CheckCircle2 className="h-4 w-4 text-[var(--color-success)]" />
                ) : (
                  <Loader2 className="h-4 w-4 animate-spin text-[var(--color-accent)]" />
                )}
                <span className="font-medium text-[var(--color-ink)]">
                  {step === "scripting" && "Step 1/3: Writing 2-host dialogue with Sarvam 105B…"}
                  {step === "voicing" && "Step 2/3: Voicing expressive turns with Sarvam's latest TTS…"}
                  {step === "playing" &&
                    `Step 3/3: Playing Turn ${(activeIdx ?? 0) + 1} of ${turns.length}…`}
                  {step === "ready" && "Demo complete — replay or export full WAV above."}
                </span>
              </div>

              {prism && (
                <span className="font-mono-tech text-[11px] text-[var(--color-muted)]">
                  Sarvam Prism: {Math.round(prism.naturalness * 100)}% natural ·{" "}
                  {prism.qualityLabel} · {prism.vibe}
                </span>
              )}
            </div>
          )}

          {/* Dialogue Output */}
          {turns.length > 0 && (
            <div className="divide-y divide-[var(--color-rule)]">
              {turns.map((t, idx) => (
                <div
                  key={idx}
                  className={`py-3.5 px-3 -mx-3 rounded-[var(--radius-part)] ${
                    activeIdx === idx ? "bg-[var(--color-accent-soft)]" : ""
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`text-xs font-semibold ${
                        t.speaker === "A"
                          ? "text-[var(--color-accent)]"
                          : "text-[var(--color-ink)]"
                      }`}
                    >
                      {t.speakerName}
                    </span>
                    <span className="text-[11px] text-[var(--color-muted)]">
                      {t.emotion}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--color-ink-2)] leading-relaxed">
                    {t.text}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
