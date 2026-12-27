"use client";

/* MIT License — Opensource UI (https://opensourceui.in/components/voice-assistant) by Bidyut Kundu */
import {
  forwardRef,
  useEffect,
  useState,
  type ComponentPropsWithoutRef,
} from "react";
import { Mic } from "lucide-react";
import { cn } from "@/lib/cn";

const WAVEFORM_BAR_COUNT = 16;
const WAVEFORM_BAR_IDS = Array.from(
  { length: WAVEFORM_BAR_COUNT },
  (_, bar) => bar
);
const IDLE_BAR_HEIGHT = 16;
const RESTING_BAR_HEIGHT = 20;

export type VoiceAssistantWidgetProps = Readonly<
  {
    label?: string;
    idleLabel?: string;
    title?: string;
    active?: boolean;
    onToggle?: () => void;
    disabled?: boolean;
  } & ComponentPropsWithoutRef<"div">
>;

export const VoiceAssistantWidget = forwardRef<
  HTMLDivElement,
  VoiceAssistantWidgetProps
>(
  (
    {
      className,
      label = "Listening…",
      idleLabel = "Tap to speak",
      title = "Voice AI",
      active: controlledActive,
      onToggle,
      disabled = false,
      ...props
    },
    ref
  ) => {
    const [uncontrolledActive, setUncontrolledActive] = useState(false);
    const active = controlledActive ?? uncontrolledActive;

    const [levels, setLevels] = useState<number[]>(() =>
      WAVEFORM_BAR_IDS.map(() => RESTING_BAR_HEIGHT)
    );

    useEffect(() => {
      if (!active) {
        setLevels(WAVEFORM_BAR_IDS.map(() => IDLE_BAR_HEIGHT));
        return;
      }

      const timer = globalThis.setInterval(() => {
        setLevels(WAVEFORM_BAR_IDS.map(() => 18 + Math.random() * 68));
      }, 100);

      return () => globalThis.clearInterval(timer);
    }, [active]);

    const handleToggle = () => {
      if (disabled) return;
      if (onToggle) {
        onToggle();
      } else {
        setUncontrolledActive((prev) => !prev);
      }
    };

    return (
      <div
        ref={ref}
        data-slot="voice-assistant-widget"
        className={cn(
          "flex items-center justify-between gap-3 rounded-[var(--radius-part)] border border-[var(--color-rule)] bg-[var(--color-paper)] px-3.5 py-2.5 select-none",
          className
        )}
        {...props}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            disabled={disabled}
            onClick={handleToggle}
            aria-label={active ? "Stop listening" : "Start listening"}
            aria-pressed={active}
            className={cn(
              "flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-all active:scale-95 disabled:opacity-50",
              active
                ? "bg-[var(--color-accent)] text-white shadow-[0_0_0_4px_rgba(200,85,45,0.18)]"
                : "bg-[var(--color-ink)] text-[var(--color-paper)] hover:bg-[var(--color-accent)]"
            )}
          >
            <Mic className="h-4 w-4" strokeWidth={1.75} />
          </button>

          <div className="min-w-0">
            <p className="text-[10px] font-mono-tech uppercase tracking-[0.08em] text-[var(--color-muted)]">
              {title}
            </p>
            <p className="text-xs font-medium text-[var(--color-ink)] truncate">
              {active ? label : idleLabel}
            </p>
          </div>
        </div>

        <div className="flex h-8 items-end justify-center gap-0.5 shrink-0">
          {WAVEFORM_BAR_IDS.map((bar) => (
            <span
              key={bar}
              className={cn(
                "w-1 rounded-full transition-all duration-100",
                active ? "bg-[var(--color-accent)]" : "bg-[var(--color-rule)]"
              )}
              style={{ height: `${levels[bar]}%` }}
            />
          ))}
        </div>
      </div>
    );
  }
);

VoiceAssistantWidget.displayName = "VoiceAssistantWidget";
