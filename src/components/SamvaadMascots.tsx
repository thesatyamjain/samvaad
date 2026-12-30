"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export type MascotMode = "idle" | "listening" | "thinking" | "speaking";

export interface SamvaadMascotsProps {
  hostAName: string;
  hostBName: string;
  activeSpeaker: "A" | "B" | null;
  mode: MascotMode;
  emotionText?: string;
  onTapHost?: (speaker: "A" | "B") => void;
  className?: string;
}

type FacialMood =
  | "neutral"
  | "happy"
  | "whisper"
  | "surprised"
  | "thoughtful"
  | "intense";

const HOST_QUIPS: Record<"A" | "B", string[]> = {
  A: [
    "Namaste! Ready to riff?",
    "Tap Listen to hear us!",
    "Try <happy> or [LAUGH]!",
    "Ask us anything!",
  ],
  B: [
    "Haanji, bilkul ready!",
    "Switch languages anytime!",
    "Try <whisper> for drama!",
    "Voice check — 1, 2, 3!",
  ],
};

function detectMood(text?: string): FacialMood {
  if (!text) return "neutral";
  const lower = text.toLowerCase();
  if (
    lower.includes("<happy>") ||
    lower.includes("[laugh]") ||
    lower.includes("excited") ||
    lower.includes("warm")
  ) {
    return "happy";
  }
  if (lower.includes("<whisper>")) return "whisper";
  if (
    lower.includes("<fear>") ||
    lower.includes("<confused>") ||
    lower.includes("surprised") ||
    lower.includes("curious")
  ) {
    return "surprised";
  }
  if (lower.includes("<angry>") || lower.includes("<shout>")) return "intense";
  if (
    lower.includes("<sad>") ||
    lower.includes("[sigh]") ||
    lower.includes("thoughtful")
  ) {
    return "thoughtful";
  }
  return "neutral";
}

function InteractiveHost({
  id,
  name,
  role,
  primary,
  secondary,
  headGradFrom,
  headGradTo,
  isActive,
  mode,
  mood,
  eyeOffset,
  isBlinking,
  onTap,
}: {
  id: "A" | "B";
  name: string;
  role: string;
  primary: string;
  secondary: string;
  headGradFrom: string;
  headGradTo: string;
  isActive: boolean;
  mode: MascotMode;
  mood: FacialMood;
  eyeOffset: { x: number; y: number };
  isBlinking: boolean;
  onTap: () => void;
}) {
  const [poked, setPoked] = useState(false);
  const [quipIndex, setQuipIndex] = useState(0);
  const [mouthOpen, setMouthOpen] = useState(false);

  const isSpeaking = isActive && mode === "speaking";
  const isThinking = mode === "thinking";
  const isListening = mode === "listening";

  // Realistic lip-sync cadence while speaking
  useEffect(() => {
    if (!isSpeaking) return;
    const timer = window.setInterval(() => {
      setMouthOpen((prev) => !prev);
    }, 170);
    return () => window.clearInterval(timer);
  }, [isSpeaking]);

  const handleClick = () => {
    setPoked(true);
    setQuipIndex((prev) => (prev + 1) % HOST_QUIPS[id].length);
    window.setTimeout(() => setPoked(false), 1400);
    onTap();
  };

  const gradId = `sv-head-${id}`;
  const shadeId = `sv-shade-${id}`;

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`Interact with ${name} (${role})`}
      className={cn(
        "group relative flex items-center gap-2.5 sm:gap-3.5 rounded-[var(--radius-part)] border px-2.5 py-2 sm:px-3.5 sm:py-3 text-left cursor-pointer transition-all duration-200 select-none",
        isSpeaking
          ? "border-[var(--color-accent)] bg-[var(--color-paper)] shadow-[0_6px_18px_-6px_rgba(200,85,45,0.28)] -translate-y-0.5"
          : "border-[var(--color-rule)] bg-[var(--color-paper-2)] hover:border-[var(--color-accent)] hover:bg-[var(--color-paper)]",
        poked && "scale-[0.98]"
      )}
    >
      {/* Playful floating speech bubble on tap */}
      {poked && (
        <span
          role="status"
          className="absolute -top-3.5 right-3 z-10 rounded-full border border-[var(--color-accent)] bg-[var(--color-paper)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--color-ink)] shadow-sm animate-bounce"
        >
          {HOST_QUIPS[id][quipIndex]}
        </span>
      )}

      {/* Character Avatar */}
      <div className="relative shrink-0">
        {isSpeaking && (
          <span
            aria-hidden="true"
            className="absolute -inset-1.5 rounded-full animate-ping opacity-20"
            style={{ backgroundColor: primary }}
          />
        )}

        <svg
          viewBox="0 0 80 80"
          className={cn(
            "relative h-14 w-14 transition-transform duration-300",
            isSpeaking && "scale-105",
            poked && "-rotate-6 scale-110",
            "group-hover:scale-105"
          )}
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={gradId} cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor={headGradFrom} />
              <stop offset="100%" stopColor={headGradTo} />
            </radialGradient>
            <radialGradient id={shadeId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={primary} stopOpacity="0.24" />
              <stop offset="100%" stopColor={primary} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Ground shadow */}
          <ellipse cx="40" cy="73" rx="18" ry="4" fill="#1C1917" fillOpacity="0.12" />

          {/* Ambient Nada glow */}
          <circle cx="40" cy="40" r="35" fill={`url(#${shadeId})`} />

          {/* Studio Headphone Band */}
          <path
            d="M15 41 C15 21, 65 21, 65 41"
            fill="none"
            stroke="#292524"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M16 40 C16 22, 64 22, 64 40"
            fill="none"
            stroke={primary}
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Headphone Earcups */}
          <rect x="9.5" y="34" width="9" height="17" rx="4.5" fill="#292524" />
          <rect x="11.5" y="37" width="3.5" height="11" rx="1.75" fill={primary} />
          <rect x="61.5" y="34" width="9" height="17" rx="4.5" fill="#292524" />
          <rect x="65" y="37" width="3.5" height="11" rx="1.75" fill={primary} />

          {/* 3D Shaded Face */}
          <circle
            cx="40"
            cy="42"
            r="24"
            fill={`url(#${gradId})`}
            stroke="#292524"
            strokeWidth="2"
          />

          {/* Specular forehead sheen */}
          <ellipse
            cx="32"
            cy="27"
            rx="7"
            ry="3.2"
            transform="rotate(-18 32 27)"
            fill="#FFFFFF"
            fillOpacity="0.48"
          />

          {/* Bindu Tilak */}
          <circle cx="40" cy="27.5" r="2.4" fill={primary} />

          {/* Warm rosy cheeks */}
          <ellipse
            cx="24.5"
            cy="46.5"
            rx="4.2"
            ry="2.4"
            fill={secondary}
            fillOpacity={mood === "happy" || poked ? 0.55 : 0.32}
          />
          <ellipse
            cx="55.5"
            cy="46.5"
            rx="4.2"
            ry="2.4"
            fill={secondary}
            fillOpacity={mood === "happy" || poked ? 0.55 : 0.32}
          />

          {/* Eyebrows */}
          <path
            d={
              mood === "intense"
                ? "M25 33 L33 35.5"
                : mood === "surprised"
                ? "M25 32 Q29 29.5 33 32"
                : "M25.5 33.5 Q29.5 32 33 33.5"
            }
            fill="none"
            stroke="#292524"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d={
              mood === "intense"
                ? "M55 33 L47 35.5"
                : mood === "surprised"
                ? "M47 32 Q51 29.5 55 32"
                : "M47 33.5 Q50.5 32 54.5 33.5"
            }
            fill="none"
            stroke="#292524"
            strokeWidth="1.9"
            strokeLinecap="round"
          />

          {/* Eyes (with blinking, wink on poke, and cursor tracking) */}
          {poked ? (
            <>
              <path
                d="M25.5 40 Q29.5 36.5 33.5 40"
                fill="none"
                stroke="#1C1917"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M46.5 40 Q50.5 36.5 54.5 40"
                fill="none"
                stroke="#1C1917"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </>
          ) : isBlinking ? (
            <>
              <line x1="26" y1="40" x2="33" y2="40" stroke="#1C1917" strokeWidth="2.2" strokeLinecap="round" />
              <line x1="47" y1="40" x2="54" y2="40" stroke="#1C1917" strokeWidth="2.2" strokeLinecap="round" />
            </>
          ) : mood === "happy" && isSpeaking ? (
            <>
              <path
                d="M25.5 40.5 Q29.5 36 33.5 40.5"
                fill="none"
                stroke="#1C1917"
                strokeWidth="2.3"
                strokeLinecap="round"
              />
              <path
                d="M46.5 40.5 Q50.5 36 54.5 40.5"
                fill="none"
                stroke="#1C1917"
                strokeWidth="2.3"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              {/* Eye whites */}
              <circle cx="29.5" cy="40" r="4.3" fill="#FFFFFF" stroke="#292524" strokeWidth="1.2" />
              <circle cx="50.5" cy="40" r="4.3" fill="#FFFFFF" stroke="#292524" strokeWidth="1.2" />
              {/* Tracking pupils */}
              <circle
                cx={29.5 + eyeOffset.x}
                cy={40 + (isThinking ? -1.2 : eyeOffset.y)}
                r={mood === "surprised" ? 2.4 : 2.1}
                fill="#1C1917"
              />
              <circle
                cx={50.5 + eyeOffset.x}
                cy={40 + (isThinking ? -1.2 : eyeOffset.y)}
                r={mood === "surprised" ? 2.4 : 2.1}
                fill="#1C1917"
              />
              {/* Eye catchlights */}
              <circle cx={28.7 + eyeOffset.x} cy={39 + eyeOffset.y} r="0.8" fill="#FFFFFF" />
              <circle cx={49.7 + eyeOffset.x} cy={39 + eyeOffset.y} r="0.8" fill="#FFFFFF" />
            </>
          )}

          {/* Mouth */}
          {isSpeaking ? (
            mood === "whisper" ? (
              <ellipse cx="40" cy="52" rx="3.2" ry="2.4" fill={primary} stroke="#292524" strokeWidth="1.4" />
            ) : mouthOpen ? (
              <g>
                <path
                  d="M33.5 50 Q40 58 46.5 50 Z"
                  fill="#7C2D12"
                  stroke="#292524"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <ellipse cx="40" cy="53.6" rx="3" ry="1.4" fill="#FB7185" />
              </g>
            ) : (
              <path
                d="M34.5 51 Q40 54.5 45.5 51"
                fill="none"
                stroke="#292524"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            )
          ) : isThinking ? (
            <circle cx="42" cy="52" r="2" fill="#57534E" />
          ) : poked || mood === "happy" ? (
            <path
              d="M33 50 Q40 57 47 50"
              fill="none"
              stroke="#292524"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M35 51.5 Q40 54.5 45 51.5"
              fill="none"
              stroke="#292524"
              strokeWidth="2"
              strokeLinecap="round"
            />
          )}

          {/* Boom Mic */}
          <path
            d="M15 47 Q22 57 32 54.5"
            fill="none"
            stroke="#292524"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle
            cx="32.5"
            cy="54.5"
            r="2.4"
            fill={isSpeaking || isListening ? primary : "#57534E"}
          />
        </svg>
      </div>

      {/* Name & Live Status */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-medium text-[var(--color-ink)] truncate">
            {name}
          </span>
          {isSpeaking ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-accent-soft)] px-1.5 py-0.5 text-[10px] font-mono-tech text-[var(--color-accent)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent)] animate-pulse" />
              On Air
            </span>
          ) : (
            <span className="text-[10px] font-mono-tech text-[var(--color-muted)] opacity-0 group-hover:opacity-100 transition-opacity">
              Tap me
            </span>
          )}
        </div>
        <p className="text-xs text-[var(--color-muted)] truncate mt-0.5">
          {isSpeaking
            ? mood === "happy"
              ? "Laughing & riffing…"
              : mood === "whisper"
              ? "Whispering…"
              : mood === "surprised"
              ? "Reacting…"
              : "Speaking…"
            : isThinking
            ? "Preparing lines…"
            : isListening
            ? "Listening to you…"
            : `${role} · Click to say hi`}
        </p>
      </div>
    </button>
  );
}

export default function SamvaadMascots({
  hostAName,
  hostBName,
  activeSpeaker,
  mode,
  emotionText,
  onTapHost,
  className,
}: SamvaadMascotsProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [isBlinking, setIsBlinking] = useState(false);

  const mood = detectMood(emotionText);

  // Subtle natural blinking
  useEffect(() => {
    const blinkLoop = window.setInterval(() => {
      setIsBlinking(true);
      window.setTimeout(() => setIsBlinking(false), 140);
    }, 3800);
    return () => window.clearInterval(blinkLoop);
  }, []);

  // Subtle cursor eye-tracking across the page
  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / 260;
      const dy = (e.clientY - cy) / 260;
      setEyeOffset({
        x: Math.max(-1.6, Math.min(1.6, dx)),
        y: Math.max(-1.2, Math.min(1.2, dy)),
      });
    };
    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, []);

  return (
    <div
      ref={containerRef}
      aria-label="Interactive Samvaad host mascots"
      className={cn("grid grid-cols-2 gap-2 sm:gap-2.5", className)}
    >
      <InteractiveHost
        id="A"
        name={hostAName}
        role="Host A"
        primary="#C8552D"
        secondary="#F97316"
        headGradFrom="#FFF9F2"
        headGradTo="#FFE5CC"
        isActive={activeSpeaker === "A"}
        mode={mode}
        mood={activeSpeaker === "A" ? mood : "neutral"}
        eyeOffset={eyeOffset}
        isBlinking={isBlinking}
        onTap={() => onTapHost?.("A")}
      />
      <InteractiveHost
        id="B"
        name={hostBName}
        role="Host B"
        primary="#B45309"
        secondary="#F59E0B"
        headGradFrom="#FFFBF5"
        headGradTo="#FDE6C4"
        isActive={activeSpeaker === "B"}
        mode={mode}
        mood={activeSpeaker === "B" ? mood : "neutral"}
        eyeOffset={eyeOffset}
        isBlinking={isBlinking}
        onTap={() => onTapHost?.("B")}
      />
    </div>
  );
}
