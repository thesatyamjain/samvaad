"use client";

import React from "react";
import { cn } from "@/lib/cn";

export type MascotMode = "idle" | "listening" | "thinking" | "speaking";

export interface SamvaadMascotsProps {
  hostAName: string;
  hostBName: string;
  activeSpeaker: "A" | "B" | null;
  mode: MascotMode;
  emotionText?: string;
  className?: string;
}

type FacialMood = "neutral" | "happy" | "whisper" | "surprised" | "thoughtful" | "intense";

function detectMood(text?: string): FacialMood {
  if (!text) return "neutral";
  const lower = text.toLowerCase();
  if (lower.includes("<happy>") || lower.includes("[laugh]") || lower.includes("excited") || lower.includes("warm")) {
    return "happy";
  }
  if (lower.includes("<whisper>")) return "whisper";
  if (lower.includes("<fear>") || lower.includes("<confused>") || lower.includes("surprised") || lower.includes("curious")) {
    return "surprised";
  }
  if (lower.includes("<angry>") || lower.includes("<shout>")) return "intense";
  if (lower.includes("<sad>") || lower.includes("[sigh]") || lower.includes("thoughtful")) {
    return "thoughtful";
  }
  return "neutral";
}

function HostFace({
  name,
  role,
  accent,
  isActive,
  mode,
  mood,
}: {
  name: string;
  role: string;
  accent: string;
  isActive: boolean;
  mode: MascotMode;
  mood: FacialMood;
}) {
  const isSpeaking = isActive && mode === "speaking";
  const isThinking = mode === "thinking";
  const isListening = mode === "listening";

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-[var(--radius-part)] border px-3 py-2.5 transition-all duration-200",
        isSpeaking
          ? "border-[var(--color-accent)] bg-[var(--color-paper)] shadow-[0_0_0_3px_rgba(200,85,45,0.12)]"
          : "border-[var(--color-rule)] bg-[var(--color-paper-2)] opacity-85"
      )}
    >
      <div className="relative shrink-0">
        {isSpeaking && (
          <span
            aria-hidden="true"
            className="absolute -inset-1 rounded-full animate-ping opacity-25"
            style={{ backgroundColor: accent }}
          />
        )}
        <svg
          viewBox="0 0 64 64"
          className={cn(
            "relative h-11 w-11 transition-transform duration-200",
            isSpeaking && "scale-105"
          )}
          aria-hidden="true"
        >
          {/* Outer Nada Ring */}
          <circle
            cx="32"
            cy="32"
            r="30"
            fill={accent}
            fillOpacity={isSpeaking ? 0.16 : 0.08}
            stroke={isSpeaking || isListening ? accent : "#D6CFC7"}
            strokeWidth={isSpeaking ? "2.2" : "1.5"}
          />
          {/* Head */}
          <circle cx="32" cy="33" r="21" fill="#FFF8F1" stroke="#292524" strokeWidth="1.8" />
          {/* Bindu Tilak */}
          <circle cx="32" cy="20" r="2.1" fill={accent} />

          {/* Eyes */}
          {mood === "happy" && isSpeaking ? (
            <>
              <path d="M21 31 Q24 27 27 31" fill="none" stroke="#1C1917" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M37 31 Q40 27 43 31" fill="none" stroke="#1C1917" strokeWidth="2.2" strokeLinecap="round" />
            </>
          ) : mood === "intense" ? (
            <>
              <line x1="20" y1="26" x2="27" y2="28.5" stroke="#1C1917" strokeWidth="2" strokeLinecap="round" />
              <line x1="44" y1="26" x2="37" y2="28.5" stroke="#1C1917" strokeWidth="2" strokeLinecap="round" />
              <circle cx="24" cy="31" r="2.2" fill="#1C1917" />
              <circle cx="40" cy="31" r="2.2" fill="#1C1917" />
            </>
          ) : (
            <>
              <circle
                cx="24"
                cy={isThinking ? 29.5 : 31}
                r={mood === "surprised" ? 2.8 : 2.2}
                fill="#1C1917"
              />
              <circle
                cx="40"
                cy={isThinking ? 29.5 : 31}
                r={mood === "surprised" ? 2.8 : 2.2}
                fill="#1C1917"
              />
            </>
          )}

          {/* Mouth */}
          {isSpeaking ? (
            mood === "whisper" ? (
              <ellipse cx="32" cy="41" rx="3" ry="2.2" fill={accent} />
            ) : (
              <ellipse cx="32" cy="40.5" rx="5.2" ry="3.6" fill={accent} className="animate-pulse" />
            )
          ) : isThinking ? (
            <line x1="28" y1="41" x2="36" y2="41" stroke="#57534E" strokeWidth="2" strokeLinecap="round" />
          ) : mood === "happy" ? (
            <path d="M26 39 Q32 45 38 39" fill="none" stroke="#1C1917" strokeWidth="2" strokeLinecap="round" />
          ) : (
            <path d="M27 40 Q32 43 37 40" fill="none" stroke="#1C1917" strokeWidth="1.8" strokeLinecap="round" />
          )}
        </svg>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium text-[var(--color-ink)] truncate">
            {name}
          </span>
          {isSpeaking && (
            <span className="inline-flex items-center gap-0.5 text-[10px] font-mono-tech text-[var(--color-accent)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent)] animate-pulse" />
              Live
            </span>
          )}
        </div>
        <p className="text-[11px] text-[var(--color-muted)] truncate">
          {isSpeaking
            ? mood === "happy"
              ? "Speaking cheerfully"
              : mood === "whisper"
              ? "Whispering…"
              : mood === "surprised"
              ? "Reacting…"
              : "Speaking…"
            : isThinking
            ? "Thinking…"
            : isListening
            ? "Listening…"
            : role}
        </p>
      </div>
    </div>
  );
}

export default function SamvaadMascots({
  hostAName,
  hostBName,
  activeSpeaker,
  mode,
  emotionText,
  className,
}: SamvaadMascotsProps) {
  const mood = detectMood(emotionText);

  return (
    <div
      aria-label="Podcast host mascots"
      className={cn("grid grid-cols-2 gap-2.5", className)}
    >
      <HostFace
        name={hostAName}
        role="Host A"
        accent="#C8552D"
        isActive={activeSpeaker === "A"}
        mode={mode}
        mood={activeSpeaker === "A" ? mood : "neutral"}
      />
      <HostFace
        name={hostBName}
        role="Host B"
        accent="#B45309"
        isActive={activeSpeaker === "B"}
        mode={mode}
        mood={activeSpeaker === "B" ? mood : "neutral"}
      />
    </div>
  );
}
