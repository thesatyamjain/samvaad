"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import SamvaadLogo from "@/components/SamvaadLogo";
import {
  Mic2,
  Sparkles,
  Play,
  Square,
  Languages,
  Volume2,
  Loader2,
  Sliders,
  AlertCircle,
  Copy,
  Check,
  ChevronDown,
  Mic,
  Download,
  FileUp,
  ShieldCheck,
} from "lucide-react";
import {
  LANGUAGES,
  SPEAKERS,
  STORY_PRESETS,
  EXPRESSIVE_TAGS,
  SCRIPT_MODELS,
  LAB_STRESS_PRESETS,
  type StoryPreset,
} from "@/lib/presets";
import type { DialogueTurn, PrismEvaluation } from "@/lib/sarvam";
import { mergeWavBase64Clips, getWavDurationSeconds } from "@/lib/audio";
import { VoiceAssistantWidget } from "@/components/ui/voice-assistant-widget";
import SamvaadMascots from "@/components/SamvaadMascots";

interface AudioTurn extends DialogueTurn {
  audioBase64?: string;
  modelUsed?: string;
}

interface LabTakeMeta {
  requestId?: string;
  warnings?: string[] | null;
  latencyMs?: number;
  durationSec?: number;
}

interface LabVerification {
  transcript: string;
  matchPct: number;
  status: "Pass" | "Warn" | "Review";
}

const nowMs = () => performance.now();

interface SelectOption {
  value: string;
  label: string;
  hint?: string;
}

function RibbonSelect({
  id,
  labelId,
  value,
  options,
  onChange,
}: {
  id: string;
  labelId: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const selected = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      const idx = options.findIndex((o) => o.value === value);
      const next =
        e.key === "ArrowDown"
          ? (idx + 1) % options.length
          : (idx - 1 + options.length) % options.length;
      onChange(options[next].value);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={labelId}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        className={`w-full min-h-[44px] ribbon-well px-3 py-2.5 text-base sm:text-sm text-[var(--color-ink)] flex items-center justify-between gap-2 text-left cursor-pointer transition-[border-color] duration-[var(--dur-micro)] ${
          open ? "border-[var(--color-focus)]" : ""
        }`}
      >
        <span className="truncate">
          {selected.label}
          {selected.hint ? (
            <span className="text-[var(--color-muted)]"> ({selected.hint})</span>
          ) : null}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-[var(--color-muted)] shrink-0 transition-transform duration-[var(--dur-micro)] ${
            open ? "rotate-180 text-[var(--color-accent)]" : ""
          }`}
          strokeWidth={1.75}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-labelledby={labelId}
          className="absolute left-0 right-0 mt-1.5 z-[var(--z-dropdown)] max-h-64 overflow-y-auto rounded-[var(--radius-part)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] shadow-[var(--edge-light),var(--shadow-panel)] p-1 space-y-0.5"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full min-h-[42px] px-3 py-2 rounded-[6px] text-sm flex items-center justify-between gap-2 text-left cursor-pointer transition-[background-color,color] duration-[var(--dur-micro)] ${
                    isSelected
                      ? "bg-[var(--color-accent-soft)] text-[var(--color-ink)] font-medium"
                      : "text-[var(--color-ink-2)] hover:bg-[var(--color-paper-3)] hover:text-[var(--color-ink)]"
                  }`}
                >
                  <span className="truncate">
                    {opt.label}
                    {opt.hint ? (
                      <span className="text-[var(--color-muted)] font-normal">
                        {" "}
                        ({opt.hint})
                      </span>
                    ) : null}
                  </span>
                  {isSelected && (
                    <Check
                      className="h-3.5 w-3.5 text-[var(--color-accent)] shrink-0"
                      strokeWidth={2}
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function SamvaadStudio() {
  const [activeTab, setActiveTab] = useState<"studio" | "voicelab">("studio");

  // Studio state
  const [topic, setTopic] = useState(STORY_PRESETS[0].topic);
  const [tone, setTone] = useState<StoryPreset["tone"]>(STORY_PRESETS[0].tone);
  const [languageCode, setLanguageCode] = useState("hi-IN");
  const [hostASpeaker, setHostASpeaker] = useState("mohit_hi_conversational");
  const [hostBSpeaker, setHostBSpeaker] = useState("ritu_hi_conversation");
  const [pace, setPace] = useState(1.0);
  const [scriptModel, setScriptModel] = useState("sarvam-105b");

  const [dialogue, setDialogue] = useState<AudioTurn[]>([]);
  const [prismEval, setPrismEval] = useState<PrismEvaluation | null>(null);
  const [isEvaluatingPrism, setIsEvaluatingPrism] = useState(false);
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSynthesizingAll, setIsSynthesizingAll] = useState(false);
  const [activePlayIndex, setActivePlayIndex] = useState<number | null>(null);
  const [ttsModelBadge, setTtsModelBadge] = useState<string>(
    "Sarvam's latest TTS model"
  );
  const [error, setError] = useState<string | null>(null);

  // Voice Lab state
  const [labText, setLabText] = useState(
    "<happy>Namaste! [LAUGH] Welcome to Samvaad, testing expressive Indian voices with Sarvam AI."
  );
  const [labLang, setLabLang] = useState("hi-IN");
  const [labSpeaker, setLabSpeaker] = useState("ritu_hi_conversation");
  const [labPace, setLabPace] = useState(1.0);
  const [labPitch, setLabPitch] = useState(0.0);
  const [labAudio, setLabAudio] = useState<string | null>(null);
  const [labMeta, setLabMeta] = useState<LabTakeMeta | null>(null);
  const [isLabLoading, setIsLabLoading] = useState(false);
  const [betaNotes, setBetaNotes] = useState("");
  const [copiedNotes, setCopiedNotes] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isExportingWav, setIsExportingWav] = useState(false);
  const [isParsingDoc, setIsParsingDoc] = useState(false);
  const [articleUrl, setArticleUrl] = useState("");
  const [isFetchingUrl, setIsFetchingUrl] = useState(false);
  const [labSpeakerB, setLabSpeakerB] = useState("mohit_hi_conversational");
  const [labAudioB, setLabAudioB] = useState<string | null>(null);
  const [labMetaB, setLabMetaB] = useState<LabTakeMeta | null>(null);
  const [isLabBLoading, setIsLabBLoading] = useState(false);
  const [labVerifyA, setLabVerifyA] = useState<LabVerification | null>(null);
  const [labVerifyB, setLabVerifyB] = useState<LabVerification | null>(null);
  const [isVerifyingA, setIsVerifyingA] = useState(false);
  const [isVerifyingB, setIsVerifyingB] = useState(false);
  const [abVote, setAbVote] = useState<"A" | "B" | "Tie" | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [cloneClip, setCloneClip] = useState<Blob | null>(null);
  const [cloneClipName, setCloneClipName] = useState<string>("");
  const [cloneConsent, setCloneConsent] = useState(false);
  const [isCloneRecording, setIsCloneRecording] = useState(false);
  const [isCloning, setIsCloning] = useState(false);
  const [cloneAudio, setCloneAudio] = useState<string | null>(null);
  const [cloneRequestId, setCloneRequestId] = useState<string | null>(null);
  const [hostQuestion, setHostQuestion] = useState("");
  const [isAskingHosts, setIsAskingHosts] = useState(false);
  const [isAskRecording, setIsAskRecording] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopFlagRef = useRef(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const docInputRef = useRef<HTMLInputElement | null>(null);
  const cloneInputRef = useRef<HTMLInputElement | null>(null);
  const cloneRecorderRef = useRef<MediaRecorder | null>(null);
  const askRecorderRef = useRef<MediaRecorder | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get("tab");
    if (tab === "voicelab" || tab === "studio") {
      queueMicrotask(() => setActiveTab(tab));
    }

    const sharedUrl = params.get("url")?.trim();
    const sharedText = params.get("text")?.trim();
    const urlFromText = sharedText?.match(/https?:\/\/\S+/)?.[0];
    const targetUrl = sharedUrl || urlFromText;

    if (targetUrl) {
      queueMicrotask(() => {
        setArticleUrl(targetUrl);
        setIsFetchingUrl(true);
        fetch("/api/fetch-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: targetUrl }),
        })
          .then((r) =>
            (r.json() as Promise<{ text?: string }>).then((d) => ({
              ok: r.ok,
              d,
            }))
          )
          .then(({ ok, d }) => {
            if (ok && d.text) setTopic(String(d.text));
          })
          .catch(() => {})
          .finally(() => setIsFetchingUrl(false));
      });
    } else if (sharedText) {
      queueMicrotask(() => setTopic(sharedText.slice(0, 4000)));
    }

    return () => {
      stopFlagRef.current = true;
      audioRef.current?.pause();
    };
  }, []);

  const switchTab = (tab: "studio" | "voicelab") => {
    setActiveTab(tab);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tab);
    window.history.replaceState({}, "", url.toString());
  };

  const stopPlayback = () => {
    stopFlagRef.current = true;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setActivePlayIndex(null);
  };

  const applyPreset = (preset: StoryPreset) => {
    stopPlayback();
    setTopic(preset.topic);
    setTone(preset.tone);
    setError(null);
  };

  const safeJson = async (res: Response) => {
    const text = await res.text();
    try {
      return JSON.parse(text);
    } catch {
      throw new Error(
        `Server returned ${res.status}: ${text.slice(0, 140) || res.statusText}`
      );
    }
  };

  const getDefaultSpeakersForLanguage = (code: string): [string, string] => {
    const pairs: Record<string, [string, string]> = {
      "hi-IN": ["mohit_hi_conversational", "ritu_hi_conversation"],
      "en-IN": ["dev_en_conversational", "aparna_en_companion"],
      "ta-IN": ["gokul_ta_narration", "aparna_en_companion"],
      "te-IN": ["kavitha_te_narration", "dev_en_conversational"],
      "mr-IN": ["mrunal_mr_narration", "ritu_hi_conversation"],
      "kn-IN": ["suchitra_kn_narration", "dev_en_conversational"],
      "pa-IN": ["harpreet_pa_narration", "ritu_hi_conversation"],
      "bn-IN": ["bimal_bn_suspense", "aparna_en_companion"],
    };
    return pairs[code] ?? ["shubh_enhi_companion", "aparna_en_companion"];
  };

  const handleSelectLanguage = (code: string) => {
    setLanguageCode(code);
    const [a, b] = getDefaultSpeakersForLanguage(code);
    setHostASpeaker(a);
    setHostBSpeaker(b);
  };

  const evaluateWithPrism = async (turnsToEval: AudioTurn[]) => {
    if (!turnsToEval.length) return;
    setIsEvaluatingPrism(true);
    try {
      const res = await fetch("/api/evaluate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dialogue: turnsToEval }),
      });
      const data = await safeJson(res);
      if (res.ok) {
        setPrismEval(data);
      }
    } catch {
      // Non-blocking quality badge
    } finally {
      setIsEvaluatingPrism(false);
    }
  };

  const handleGenerateScript = async () => {
    stopPlayback();
    setError(null);
    setPrismEval(null);
    setIsGeneratingScript(true);
    try {
      const hostA = SPEAKERS.find((s) => s.id === hostASpeaker)?.name ?? "Mohit";
      const hostB = SPEAKERS.find((s) => s.id === hostBSpeaker)?.name ?? "Ritu";

      const res = await fetch("/api/generate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          languageCode,
          tone,
          hostAName: hostA,
          hostBName: hostB,
          turns: 6,
          model: scriptModel,
        }),
      });
      const data = await safeJson(res);
      if (!res.ok) throw new Error(data.error || "Script generation failed");
      setDialogue(data.dialogue);
      void evaluateWithPrism(data.dialogue);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleTranslateDialogue = async (targetCode: string) => {
    if (!dialogue.length) {
      handleSelectLanguage(targetCode);
      return;
    }
    stopPlayback();
    setError(null);
    setIsTranslating(true);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          texts: dialogue.map((d) => d.text),
          sourceLanguageCode: languageCode,
          targetLanguageCode: targetCode,
        }),
      });
      const data = await safeJson(res);
      if (!res.ok) throw new Error(data.error || "Translation failed");

      const [nextA, nextB] = getDefaultSpeakersForLanguage(targetCode);
      const nextAName = SPEAKERS.find((s) => s.id === nextA)?.name ?? "Host A";
      const nextBName = SPEAKERS.find((s) => s.id === nextB)?.name ?? "Host B";
      setLanguageCode(targetCode);
      setHostASpeaker(nextA);
      setHostBSpeaker(nextB);
      setDialogue((prev) =>
        prev.map((turn, i) => ({
          ...turn,
          speakerName: turn.speaker === "B" ? nextBName : nextAName,
          text: data.translated?.[i] || turn.text,
          audioBase64: undefined,
        }))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Translation failed");
    } finally {
      setIsTranslating(false);
    }
  };

  const synthesizeTurn = async (turn: AudioTurn): Promise<AudioTurn> => {
    if (turn.audioBase64) return turn;
    const speaker = turn.speaker === "B" ? hostBSpeaker : hostASpeaker;
    const res = await fetch("/api/synthesize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: turn.text,
        languageCode,
        speaker,
        pace,
      }),
    });
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || "TTS failed");
    if (data.modelUsed) {
      setTtsModelBadge(
        String(data.modelUsed).includes("v4")
          ? "Sarvam's latest TTS model"
          : data.modelUsed
      );
    }
    return {
      ...turn,
      audioBase64: data.audioBase64,
      modelUsed: data.modelUsed,
    };
  };

  const playBase64 = (b64: string): Promise<void> =>
    new Promise((resolve, reject) => {
      const audio = new Audio(`data:audio/wav;base64,${b64}`);
      audioRef.current = audio;
      audio.onended = () => resolve();
      audio.onerror = () => reject(new Error("Audio playback failed"));
      audio.play().catch(reject);
    });

  const handlePlayAll = async () => {
    if (!dialogue.length) return;
    stopPlayback();
    stopFlagRef.current = false;
    setError(null);
    setIsSynthesizingAll(true);

    try {
      const updated = [...dialogue];
      const pending = new Map<number, Promise<AudioTurn>>();

      const queueTurn = (idx: number): Promise<AudioTurn> => {
        const existing = pending.get(idx);
        if (existing) return existing;
        const p = synthesizeTurn(updated[idx]).then((synthesized) => {
          updated[idx] = synthesized;
          setDialogue((prev) =>
            prev.map((item, j) => (j === idx ? synthesized : item))
          );
          return synthesized;
        });
        pending.set(idx, p);
        return p;
      };

      // Kick off first 2 turns immediately
      queueTurn(0);
      if (updated.length > 1) void queueTurn(1).catch(() => {});

      for (let i = 0; i < updated.length; i++) {
        if (stopFlagRef.current) break;

        // Pre-fetch up to 2 turns ahead while current turn is fetched/playing
        if (i + 1 < updated.length) void queueTurn(i + 1).catch(() => {});
        if (i + 2 < updated.length) void queueTurn(i + 2).catch(() => {});

        const synthesized = await queueTurn(i);
        if (stopFlagRef.current) break;

        setIsSynthesizingAll(false);
        setActivePlayIndex(i);
        if (synthesized.audioBase64) {
          await playBase64(synthesized.audioBase64);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Playback failed");
    } finally {
      setIsSynthesizingAll(false);
      setActivePlayIndex(null);
    }
  };

  const handlePlaySingle = async (idx: number) => {
    stopPlayback();
    stopFlagRef.current = false;
    setError(null);
    try {
      setActivePlayIndex(idx);
      const synthesized = await synthesizeTurn(dialogue[idx]);
      setDialogue((prev) => prev.map((t, i) => (i === idx ? synthesized : t)));
      if (synthesized.audioBase64 && !stopFlagRef.current) {
        await playBase64(synthesized.audioBase64);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Audio failed");
    } finally {
      setActivePlayIndex(null);
    }
  };

  const handleToggleRecord = async () => {
    setError(null);
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const audioBlob = new Blob(chunks, {
          type: recorder.mimeType || "audio/webm",
        });
        if (!audioBlob.size) return;

        setIsTranscribing(true);
        try {
          const form = new FormData();
          form.append("file", audioBlob, "topic.webm");
          form.append("languageCode", languageCode);

          const res = await fetch("/api/dictate", {
            method: "POST",
            body: form,
          });
          const data = await safeJson(res);
          if (!res.ok) throw new Error(data.error || "Dictation failed");
          const spoken = data.text || data.transcript;
          if (spoken) {
            setTopic((prev) =>
              prev && prev !== STORY_PRESETS[0].topic
                ? `${prev} ${spoken}`
                : spoken
            );
          }
        } catch (err) {
          setError(
            err instanceof Error ? err.message : "Could not transcribe audio"
          );
        } finally {
          setIsTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setError("Microphone access denied or unavailable in this browser.");
    }
  };

  const handleAskHosts = async (overrideQuestion?: string) => {
    const q = (overrideQuestion ?? hostQuestion).trim();
    if (!q || !dialogue.length || isAskingHosts) return;
    stopPlayback();
    stopFlagRef.current = false;
    setError(null);
    setIsAskingHosts(true);

    try {
      const hostA = SPEAKERS.find((s) => s.id === hostASpeaker)?.name ?? "Mohit";
      const hostB = SPEAKERS.find((s) => s.id === hostBSpeaker)?.name ?? "Ritu";
      const langLabel =
        LANGUAGES.find((l) => l.code === languageCode)?.label ?? "Hindi";

      const res = await fetch("/api/ask-hosts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          topic,
          recentTurns: dialogue,
          languageCode,
          languageLabel: langLabel,
          hostAName: hostA,
          hostBName: hostB,
        }),
      });
      const data = await safeJson(res);
      if (!res.ok) throw new Error(data.error || "Hosts could not reply.");

      const replyTurns = Array.isArray(data.turns)
        ? (data.turns as AudioTurn[])
        : [];
      if (!replyTurns.length) return;

      const startIndex = dialogue.length;
      const extended = [...dialogue, ...replyTurns];
      setDialogue(extended);
      setHostQuestion("");

      // Pre-fetch & play the 2 live reply turns immediately
      const synthPromises = replyTurns.map((t) => synthesizeTurn(t));
      synthPromises.forEach((p) => {
        void p.catch(() => {});
      });
      for (let i = 0; i < replyTurns.length; i++) {
        if (stopFlagRef.current) break;
        const synthesized = await synthPromises[i];
        const targetIdx = startIndex + i;
        setDialogue((prev) =>
          prev.map((item, idx) => (idx === targetIdx ? synthesized : item))
        );
        if (stopFlagRef.current) break;
        setActivePlayIndex(targetIdx);
        if (synthesized.audioBase64) {
          await playBase64(synthesized.audioBase64);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ask the hosts failed");
    } finally {
      setIsAskingHosts(false);
      setActivePlayIndex(null);
    }
  };

  const handleAskMicToggle = async () => {
    if (isAskRecording && askRecorderRef.current) {
      askRecorderRef.current.stop();
      setIsAskRecording(false);
      return;
    }

    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, {
          type: recorder.mimeType || "audio/webm",
        });
        try {
          const form = new FormData();
          form.append("file", blob, "question.webm");
          form.append("languageCode", languageCode);
          const res = await fetch("/api/dictate", { method: "POST", body: form });
          const data = await safeJson(res);
          if (!res.ok) throw new Error(data.error || "Could not hear question");
          const spoken = String(data.text || data.transcript || "").trim();
          if (spoken) {
            setHostQuestion(spoken);
            void handleAskHosts(spoken);
          }
        } catch (err) {
          setError(err instanceof Error ? err.message : "Voice question failed");
        }
      };
      askRecorderRef.current = recorder;
      recorder.start();
      setIsAskRecording(true);
    } catch {
      setError("Microphone access denied or unavailable.");
    }
  };

  const handleCopyScript = async () => {
    if (!dialogue.length) return;
    const formatted = [
      `Samvaad Episode (${activeLanguage?.label ?? languageCode})`,
      `Topic: ${topic.slice(0, 140)}`,
      "",
      ...dialogue.map((t) => `${t.speakerName}: ${t.text}`),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedScript(true);
      window.setTimeout(() => setCopiedScript(false), 1800);
    } catch {
      setError("Could not copy script.");
    }
  };

  const handleDownloadEpisode = async () => {
    if (!dialogue.length) return;
    stopPlayback();
    setError(null);
    setIsExportingWav(true);
    try {
      const updated = [...dialogue];
      const clips: string[] = [];
      for (let i = 0; i < updated.length; i++) {
        const synthesized = await synthesizeTurn(updated[i]);
        updated[i] = synthesized;
        if (synthesized.audioBase64) clips.push(synthesized.audioBase64);
      }
      setDialogue(updated);

      const wavBlob = mergeWavBase64Clips(clips);
      const url = URL.createObjectURL(wavBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `samvaad-${languageCode.toLowerCase()}.wav`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "WAV export failed");
    } finally {
      setIsExportingWav(false);
    }
  };

  const insertLabTag = (tag: string, kind: "emotion" | "sound") => {
    setLabText((prev) =>
      kind === "emotion" ? `${tag}${prev.replace(/^<[a-z]+>/, "")}` : `${prev} ${tag}`
    );
  };

  const handleLabTest = async () => {
    stopPlayback();
    setError(null);
    setLabMeta(null);
    setLabVerifyA(null);
    setAbVote(null);
    setIsLabLoading(true);
    try {
      const t0 = nowMs();
      const res = await fetch("/api/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: labText,
          languageCode: labLang,
          speaker: labSpeaker,
          pace: labPace,
          pitch: labPitch,
        }),
      });
      const data = await safeJson(res);
      const latencyMs = Math.round(nowMs() - t0);
      if (!res.ok) throw new Error(data.error || "TTS synthesis failed");
      if (data.modelUsed) {
        setTtsModelBadge(
          String(data.modelUsed).includes("v4")
            ? "Sarvam's latest TTS model"
            : data.modelUsed
        );
      }
      const durationSec = getWavDurationSeconds(data.audioBase64);
      setLabAudio(data.audioBase64);
      setLabMeta({
        requestId: data.requestId,
        warnings: data.warnings,
        latencyMs,
        durationSec,
      });
      setIsLabLoading(false);
      void playBase64(data.audioBase64).catch(() => {});
    } catch (err) {
      setError(err instanceof Error ? err.message : "Voice Lab error");
    } finally {
      setIsLabLoading(false);
    }
  };

  const handleUploadDocument = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setIsParsingDoc(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("languageCode", languageCode);

      const res = await fetch("/api/parse-document", {
        method: "POST",
        body: form,
      });
      const data = await safeJson(res);
      if (!res.ok) throw new Error(data.error || "Document parsing failed");
      if (data.text) {
        setTopic(String(data.text));
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not parse document"
      );
    } finally {
      setIsParsingDoc(false);
      e.target.value = "";
    }
  };

  const handleFetchArticleUrl = async () => {
    const trimmed = articleUrl.trim();
    if (!trimmed) return;
    setError(null);
    setIsFetchingUrl(true);
    try {
      const res = await fetch("/api/fetch-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });
      const data = await safeJson(res);
      if (!res.ok) throw new Error(data.error || "Could not fetch article.");
      if (data.text) {
        setTopic(String(data.text));
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not read article link."
      );
    } finally {
      setIsFetchingUrl(false);
    }
  };

  const handleLabTestB = async () => {
    stopPlayback();
    setError(null);
    setLabMetaB(null);
    setLabVerifyB(null);
    setAbVote(null);
    setIsLabBLoading(true);
    try {
      const t0 = nowMs();
      const res = await fetch("/api/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: labText,
          languageCode: labLang,
          speaker: labSpeakerB,
          pace: labPace,
          pitch: labPitch,
        }),
      });
      const data = await safeJson(res);
      const latencyMs = Math.round(nowMs() - t0);
      if (!res.ok) throw new Error(data.error || "TTS B synthesis failed");
      if (data.modelUsed) {
        setTtsModelBadge(
          String(data.modelUsed).includes("v4")
            ? "Sarvam's latest TTS model"
            : data.modelUsed
        );
      }
      const durationSec = getWavDurationSeconds(data.audioBase64);
      setLabAudioB(data.audioBase64);
      setLabMetaB({
        requestId: data.requestId,
        warnings: data.warnings,
        latencyMs,
        durationSec,
      });
      setIsLabBLoading(false);
      void playBase64(data.audioBase64).catch(() => {});
    } catch (err) {
      setError(err instanceof Error ? err.message : "Voice Lab B error");
    } finally {
      setIsLabBLoading(false);
    }
  };

  const verifyLabAudio = async (side: "A" | "B") => {
    const audioBase64 = side === "A" ? labAudio : labAudioB;
    if (!audioBase64) return;
    setError(null);
    if (side === "A") setIsVerifyingA(true);
    else setIsVerifyingB(true);

    try {
      const binary = atob(audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const wavBlob = new Blob([bytes], { type: "audio/wav" });
      const form = new FormData();
      form.append("file", wavBlob, `take-${side.toLowerCase()}.wav`);
      form.append("languageCode", labLang);

      const res = await fetch("/api/transcribe", {
        method: "POST",
        body: form,
      });
      const data = await safeJson(res);
      if (!res.ok) throw new Error(data.error || "STT verification failed");

      const transcript = String(data.transcript || "").trim();
      const tokenize = (input: string) =>
        input
          .toLowerCase()
          .replace(/[^\p{L}\p{N}\s]/gu, " ")
          .trim()
          .split(/\s+/)
          .filter(Boolean);

      const expectedClean = labText.replace(/<[^>]+>|\[[^\]]+\]/g, " ");
      const expectedWords = tokenize(expectedClean);
      const actualCounts = new Map<string, number>();
      for (const word of tokenize(transcript)) {
        actualCounts.set(word, (actualCounts.get(word) ?? 0) + 1);
      }

      let matched = 0;
      for (const word of expectedWords) {
        const count = actualCounts.get(word) ?? 0;
        if (count > 0) {
          matched += 1;
          actualCounts.set(word, count - 1);
        }
      }

      const matchPct = expectedWords.length
        ? Math.min(100, Math.round((matched / expectedWords.length) * 100))
        : 0;
      const status: LabVerification["status"] =
        matchPct >= 80 ? "Pass" : matchPct >= 50 ? "Warn" : "Review";

      const result: LabVerification = { transcript, matchPct, status };
      if (side === "A") setLabVerifyA(result);
      else setLabVerifyB(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "STT verification failed"
      );
    } finally {
      if (side === "A") setIsVerifyingA(false);
      else setIsVerifyingB(false);
    }
  };

  const buildBetaReportMarkdown = () => {
    const pitchLabel =
      labPitch >= 0 ? `+${labPitch.toFixed(2)}` : labPitch.toFixed(2);
    const formatTakeSection = (
      label: string,
      speakerId: string,
      meta: LabTakeMeta | null,
      verify: LabVerification | null
    ) => {
      if (!meta && !verify) return null;
      const lines = [`### ${label} (\`${speakerId}\`)`];
      if (meta?.latencyMs !== undefined) {
        lines.push(`- **Latency:** ${meta.latencyMs} ms`);
      }
      if (meta?.durationSec !== undefined && meta.durationSec > 0) {
        lines.push(`- **WAV Duration:** ${meta.durationSec.toFixed(2)} s`);
      }
      if (meta?.requestId) {
        lines.push(`- **request_id:** \`${meta.requestId}\``);
      }
      if (meta?.warnings?.length) {
        lines.push(`- **Warnings:** ${meta.warnings.join(", ")}`);
      }
      if (verify) {
        lines.push(
          `- **Saaras STT Verification:** ${verify.status} (${verify.matchPct}% word match)`
        );
        lines.push(`- **STT Transcript:** ${verify.transcript || "_empty_"}`);
      }
      return lines.join("\n");
    };

    const sections = [
      `# Samvaad Beta Voice Report (${ttsModelBadge})`,
      `- **Language:** \`${labLang}\``,
      `- **Take A Speaker:** \`${labSpeaker}\` | **Take B Speaker:** \`${labSpeakerB}\``,
      `- **Controls:** Pace \`${labPace.toFixed(2)}x\` | Pitch \`${pitchLabel}\``,
      abVote ? `- **A/B Preference Vote:** ${abVote}` : null,
      `\n### Test Utterance\n> ${labText.trim()}`,
      formatTakeSection("Take A", labSpeaker, labMeta, labVerifyA),
      formatTakeSection("Take B", labSpeakerB, labMetaB, labVerifyB),
      betaNotes.trim() ? `\n### Tester Notes\n${betaNotes.trim()}` : null,
    ];

    return sections.filter(Boolean).join("\n\n");
  };

  const handleCopyNotes = async () => {
    const report = buildBetaReportMarkdown();
    try {
      await navigator.clipboard.writeText(report);
      setCopiedNotes(true);
      window.setTimeout(() => setCopiedNotes(false), 1800);
    } catch {
      setError("Could not copy report to clipboard");
    }
  };

  const handleDownloadNotes = () => {
    const report = buildBetaReportMarkdown();
    const blob = new Blob([report], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `samvaad-beta-report-${labLang}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCloneRecordToggle = async () => {
    if (isCloneRecording && cloneRecorderRef.current) {
      cloneRecorderRef.current.stop();
      setIsCloneRecording(false);
      return;
    }

    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, {
          type: recorder.mimeType || "audio/webm",
        });
        setCloneClip(blob);
        setCloneClipName("Mic recording");
      };
      cloneRecorderRef.current = recorder;
      recorder.start();
      setIsCloneRecording(true);
    } catch {
      setError("Microphone access denied or unavailable for voice cloning.");
    }
  };

  const handleCloneFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setError("Reference audio clip must be under 10 MB (3–15 seconds).");
      return;
    }
    setError(null);
    setCloneClip(file);
    setCloneClipName(file.name);
  };

  const handleCloneSpeak = async () => {
    if (!cloneClip || !labText.trim() || !cloneConsent) return;
    stopPlayback();
    setError(null);
    setIsCloning(true);
    try {
      const formData = new FormData();
      formData.append("refAudio", cloneClip, cloneClipName || "reference.wav");
      formData.append("text", labText.replace(/<[^>]+>|\[[A-Z]+\]/g, "").trim() || labText);
      formData.append("languageCode", labLang);
      formData.append("removeBackgroundNoise", "true");

      const res = await fetch("/api/clone-voice", {
        method: "POST",
        body: formData,
      });
      const data = await safeJson(res);
      if (!res.ok) throw new Error(data.error || "Voice cloning failed.");
      setCloneAudio(data.audioBase64);
      setCloneRequestId(data.requestId ?? null);
      setIsCloning(false);
      void playBase64(data.audioBase64).catch(() => {});
    } catch (err) {
      setError(err instanceof Error ? err.message : "Voice cloning error");
    } finally {
      setIsCloning(false);
    }
  };

  const activeLanguage = LANGUAGES.find((l) => l.code === languageCode);
  const synthesizedCount = dialogue.filter((t) => Boolean(t.audioBase64)).length;

  return (
    <div className="min-h-full flex flex-col">
      {/* Mobile-first Console Header */}
      <header className="sm:sticky sm:top-0 z-[var(--z-sticky-nav)] border-b border-[var(--color-rule)] bg-[var(--color-paper)]">
        <div className="container pt-3 sm:py-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
          <div className="flex items-center justify-between gap-3 sm:py-3.5">
            <Link href="/" className="flex items-center gap-3 no-underline group">
              <SamvaadLogo className="h-9 w-9 sm:h-10 sm:w-10 shrink-0" />
              <div>
                <h1 className="font-display text-[var(--text-lg)] font-medium leading-tight text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors">
                  Samvaad
                </h1>
                <p className="text-xs text-[var(--color-muted)] hidden sm:block">
                  Turn any topic or PDF into a podcast in your language
                </p>
              </div>
            </Link>

            <span className="sm:hidden text-[11px] font-mono-tech px-2.5 py-1 rounded-[var(--radius-part)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-accent)] whitespace-nowrap shrink-0">
              {ttsModelBadge === "Sarvam's latest TTS model" ? "Latest TTS" : ttsModelBadge}
            </span>
          </div>

          {/* Workspace Tabs */}
          <div
            role="tablist"
            aria-label="Studio workspace"
            className="grid grid-cols-2 sm:flex items-center gap-1 sm:gap-6 -mb-px w-full sm:w-auto"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                e.preventDefault();
                switchTab(activeTab === "studio" ? "voicelab" : "studio");
              }
            }}
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "studio"}
              tabIndex={activeTab === "studio" ? 0 : -1}
              onClick={() => switchTab("studio")}
              className={`min-h-[44px] sm:min-h-[56px] px-3 sm:px-1 text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap border-b-2 cursor-pointer transition-[color,border-color] duration-[var(--dur-micro)] ${
                activeTab === "studio"
                  ? "border-[var(--color-accent)] text-[var(--color-ink)]"
                  : "border-transparent text-[var(--color-muted)] hover:text-[var(--color-ink-2)]"
              }`}
            >
              <Mic2
                className={`h-4 w-4 shrink-0 ${
                  activeTab === "studio" ? "text-[var(--color-accent)]" : ""
                }`}
                strokeWidth={1.75}
              />
              <span>Create Podcast</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "voicelab"}
              tabIndex={activeTab === "voicelab" ? 0 : -1}
              onClick={() => switchTab("voicelab")}
              className={`min-h-[44px] sm:min-h-[56px] px-3 sm:px-1 text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap border-b-2 cursor-pointer transition-[color,border-color] duration-[var(--dur-micro)] ${
                activeTab === "voicelab"
                  ? "border-[var(--color-accent)] text-[var(--color-ink)]"
                  : "border-transparent text-[var(--color-muted)] hover:text-[var(--color-ink-2)]"
              }`}
            >
              <Sliders
                className={`h-4 w-4 shrink-0 ${
                  activeTab === "voicelab" ? "text-[var(--color-accent)]" : ""
                }`}
                strokeWidth={1.75}
              />
              <span>Try Voices</span>
            </button>
          </div>

          {/* Active Engine Readout */}
          <div className="hidden lg:flex items-center divide-x divide-[var(--color-rule)] border border-[var(--color-rule)] rounded-[var(--radius-part)] bg-[var(--color-paper-2)] text-xs font-mono-tech">
            <span className="px-3 py-1.5 text-[var(--color-ink-2)]">Sarvam 105B</span>
            <span className="px-3 py-1.5 text-[var(--color-ink-2)]">Translate v1</span>
            <span className="px-3 py-1.5 text-[var(--color-accent)]">{ttsModelBadge}</span>
          </div>
        </div>
      </header>

      <main className="container py-5 sm:py-8 flex-1">
        {error && (
          <div
            role="alert"
            className="mb-6 px-4 py-3 rounded-[var(--radius-part)] border border-[var(--color-error)] bg-[var(--color-error-soft)] text-[var(--color-ink)] text-sm flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 text-[var(--color-error)] shrink-0" strokeWidth={1.75} />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => setError(null)}
              className="text-xs text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {activeTab === "studio" ? (
          <div
            className={
              dialogue.length > 0
                ? "grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start"
                : "max-w-2xl mx-auto"
            }
          >
            {/* Left Desk: Episode Controls */}
            <section
              aria-label="Episode configuration"
              className={`${
              dialogue.length > 0 ? "lg:col-span-5 " : ""
              }ribbon-panel p-4 sm:p-6 space-y-5 sm:space-y-6`}
            >
              {dialogue.length === 0 && (
                <SamvaadMascots
                  hostAName={SPEAKERS.find((s) => s.id === hostASpeaker)?.name ?? "Mohit"}
                  hostBName={SPEAKERS.find((s) => s.id === hostBSpeaker)?.name ?? "Ritu"}
                  activeSpeaker={null}
                  mode={
                    isGeneratingScript
                      ? "thinking"
                      : isRecording
                      ? "listening"
                      : "idle"
                  }
                />
              )}

              <div>
                <div className="flex items-baseline justify-between mb-2.5">
                  <label
                    id="example-preset-label"
                    htmlFor="example-preset"
                    className="text-sm font-medium text-[var(--color-ink-2)]"
                  >
                    Try an example
                  </label>
                  <span className="text-xs text-[var(--color-muted)]">
                    One click
                  </span>
                </div>
                <RibbonSelect
                  id="example-preset"
                  labelId="example-preset-label"
                  value={STORY_PRESETS.find((p) => p.topic === topic)?.id ?? "custom"}
                  onChange={(val) => {
                    const preset = STORY_PRESETS.find((p) => p.id === val);
                    if (preset) applyPreset(preset);
                  }}
                  options={[
                    { value: "custom", label: "Choose a sample topic…", hint: "Custom" },
                    ...STORY_PRESETS.map((preset) => ({
                      value: preset.id,
                      label: preset.title,
                      hint: preset.category,
                    })),
                  ]}
                />
              </div>

              <div className="pt-4 border-t border-[var(--color-rule)]">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2.5">
                  <label
                    htmlFor="studio-topic"
                    className="block text-sm font-medium text-[var(--color-ink-2)]"
                  >
                    What should they talk about?
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      ref={docInputRef}
                      type="file"
                      accept=".pdf,.txt,.md,.png,.jpg,.jpeg"
                      onChange={handleUploadDocument}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => docInputRef.current?.click()}
                      disabled={isParsingDoc}
                      className="min-h-[32px] px-2.5 py-1 rounded-[var(--radius-part)] text-xs font-medium border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:border-[var(--metal-hi)] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      {isParsingDoc ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                          Parsing…
                        </>
                      ) : (
                        <>
                          <FileUp className="h-3.5 w-3.5" strokeWidth={1.75} />
                          Upload PDF
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleRecord}
                      disabled={isTranscribing}
                      className={`min-h-[32px] px-2.5 py-1 rounded-[var(--radius-part)] text-xs font-medium border inline-flex items-center gap-1.5 cursor-pointer transition-[background-color,border-color,color] duration-[var(--dur-micro)] ${
                        isRecording
                          ? "bg-[var(--color-error-soft)] border-[var(--color-error)] text-[var(--color-error)]"
                          : "bg-[var(--color-paper)] border-[var(--color-rule)] text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:border-[var(--metal-hi)]"
                      }`}
                    >
                      {isTranscribing ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                          Transcribing…
                        </>
                      ) : isRecording ? (
                        <>
                          <Square className="h-3 w-3" strokeWidth={1.75} />
                          Stop mic
                        </>
                      ) : (
                        <>
                          <Mic className="h-3.5 w-3.5" strokeWidth={1.75} />
                          Speak
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <div className="ribbon-well p-1">
                  <textarea
                    id="studio-topic"
                    rows={4}
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Paste any topic, news, or story..."
                    className="w-full bg-transparent px-3 py-2 text-base sm:text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline-none resize-y"
                  />
                </div>

                {/* Optional Web / News Article URL Import */}
                <div className="mt-2.5 flex items-center gap-2">
                  <div className="ribbon-well flex-1 px-3 py-1.5">
                    <input
                      type="url"
                      value={articleUrl}
                      onChange={(e) => setArticleUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          void handleFetchArticleUrl();
                        }
                      }}
                      placeholder="Paste article link (https://...)"
                      className="w-full bg-transparent text-xs text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleFetchArticleUrl}
                    disabled={isFetchingUrl || !articleUrl.trim()}
                    className="min-h-[34px] px-3 rounded-[var(--radius-part)] border border-[var(--color-rule)] bg-[var(--color-paper)] text-xs font-medium text-[var(--color-ink-2)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] disabled:opacity-40 cursor-pointer shrink-0 inline-flex items-center gap-1.5"
                  >
                    {isFetchingUrl ? (
                      <>
                        <Loader2 className="h-3 w-3 animate-spin" strokeWidth={1.75} />
                        Reading…
                      </>
                    ) : (
                      "Fetch"
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  id="studio-language-label"
                  htmlFor="studio-language"
                  className="block text-xs font-medium text-[var(--color-muted)] mb-1.5"
                >
                  Language
                </label>
                <RibbonSelect
                  id="studio-language"
                  labelId="studio-language-label"
                  value={languageCode}
                  onChange={handleSelectLanguage}
                  options={LANGUAGES.map((l) => ({
                    value: l.code,
                    label: l.label,
                    hint: l.nativeLabel,
                  }))}
                />
              </div>

              <div className="border-t border-[var(--color-rule)] pt-3">
                <button
                  type="button"
                  aria-expanded={showAdvanced}
                  onClick={() => setShowAdvanced((v) => !v)}
                  className="w-full flex items-center justify-between text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)] py-1 cursor-pointer"
                >
                  <span>Customize voices &amp; style</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      showAdvanced ? "rotate-180" : ""
                    }`}
                    strokeWidth={1.75}
                  />
                </button>

                {showAdvanced && (
                  <div className="mt-4 space-y-4">
                    <div>
                      <label
                        id="studio-tone-label"
                        htmlFor="studio-tone"
                        className="block text-xs font-medium text-[var(--color-muted)] mb-1.5"
                      >
                        Tone
                      </label>
                      <RibbonSelect
                        id="studio-tone"
                        labelId="studio-tone-label"
                        value={tone}
                        onChange={(v) => setTone(v as StoryPreset["tone"])}
                        options={[
                          { value: "engaging", label: "Engaging" },
                          { value: "debate", label: "Friendly Debate" },
                          { value: "storytelling", label: "Storytelling" },
                          { value: "educational", label: "Educational" },
                        ]}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          id="studio-host-a-label"
                          htmlFor="studio-host-a"
                          className="block text-xs font-medium text-[var(--color-muted)] mb-1.5"
                        >
                          Host A voice
                        </label>
                        <RibbonSelect
                          id="studio-host-a"
                          labelId="studio-host-a-label"
                          value={hostASpeaker}
                          onChange={setHostASpeaker}
                          options={SPEAKERS.map((s) => ({
                            value: s.id,
                            label: s.name,
                            hint: s.role,
                          }))}
                        />
                      </div>

                      <div>
                        <label
                          id="studio-host-b-label"
                          htmlFor="studio-host-b"
                          className="block text-xs font-medium text-[var(--color-muted)] mb-1.5"
                        >
                          Host B voice
                        </label>
                        <RibbonSelect
                          id="studio-host-b"
                          labelId="studio-host-b-label"
                          value={hostBSpeaker}
                          onChange={setHostBSpeaker}
                          options={SPEAKERS.map((s) => ({
                            value: s.id,
                            label: s.name,
                            hint: s.role,
                          }))}
                        />
                      </div>
                    </div>

                    <div className="pt-1">
                      <div className="flex items-baseline justify-between mb-2">
                        <label
                          htmlFor="studio-pace"
                          className="text-xs font-medium text-[var(--color-muted)]"
                        >
                          Voice pace
                        </label>
                        <span className="text-xs font-mono-tech text-[var(--color-ink)]">
                          {pace.toFixed(2)}x
                        </span>
                      </div>
                      <input
                        id="studio-pace"
                        type="range"
                        min={0.75}
                        max={1.35}
                        step={0.05}
                        value={pace}
                        onChange={(e) => setPace(parseFloat(e.target.value))}
                        className="ribbon-fader"
                      />
                      <div className="flex justify-between text-[11px] font-mono-tech text-[var(--color-muted)] mt-1.5">
                        <span>0.75x</span>
                        <span>1.00x</span>
                        <span>1.35x</span>
                      </div>
                    </div>

                    <div>
                      <label
                        id="studio-model-label"
                        htmlFor="studio-model"
                        className="block text-xs font-medium text-[var(--color-muted)] mb-1.5"
                      >
                        AI writer model
                      </label>
                      <RibbonSelect
                        id="studio-model"
                        labelId="studio-model-label"
                        value={scriptModel}
                        onChange={setScriptModel}
                        options={SCRIPT_MODELS.map((m) => ({
                          value: m.id,
                          label: m.label,
                          hint: m.provider,
                        }))}
                      />
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleGenerateScript}
                disabled={isGeneratingScript || !topic.trim()}
                className={`w-full ribbon-btn ribbon-btn--primary min-h-[52px] inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer ${
                  isGeneratingScript ? "opacity-90 cursor-wait" : "disabled:opacity-50"
                }`}
              >
                {isGeneratingScript ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                    <span>Writing podcast…</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" strokeWidth={1.75} />
                    Create Podcast
                  </>
                )}
              </button>
            </section>

            {/* Right Stage: Episode Script & Audio Transport (shown once podcast exists) */}
            {dialogue.length > 0 && (
            <section
              aria-label="Your Podcast"
              className="lg:col-span-7 ribbon-panel p-4 sm:p-6 flex flex-col lg:min-h-[520px]"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 sm:gap-4 pb-4 sm:pb-5 border-b border-[var(--color-rule)]">
                <div>
                  <h2 className="font-display text-[var(--text-xl)] text-[var(--color-ink)]">
                    Your Podcast
                  </h2>
                  <p className="text-xs text-[var(--color-muted)] mt-1">
                    {dialogue.length > 0
                      ? `${dialogue.length} turns in ${activeLanguage?.label ?? languageCode} (${synthesizedCount} voiced)`
                      : `Translate in one click, then voice with ${ttsModelBadge}`}
                  </p>
                </div>

                <div className="w-full sm:w-auto flex flex-wrap items-center gap-2">
                  {activePlayIndex !== null || isSynthesizingAll ? (
                    <button
                      type="button"
                      onClick={stopPlayback}
                      className="w-full sm:w-auto min-h-[48px] sm:min-h-[44px] ribbon-btn border-[var(--color-error)] bg-[var(--color-error-soft)] text-[var(--color-ink)] inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Square className="h-3.5 w-3.5 text-[var(--color-error)]" strokeWidth={1.75} />
                      Stop playback
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handlePlayAll}
                      disabled={!dialogue.length || isExportingWav}
                      className="w-full sm:w-auto min-h-[48px] sm:min-h-[44px] ribbon-btn ribbon-btn--primary inline-flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Listen
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleDownloadEpisode}
                    disabled={!dialogue.length || isExportingWav}
                    className="w-full sm:w-auto min-h-[48px] sm:min-h-[44px] ribbon-btn inline-flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
                  >
                    {isExportingWav ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                        Exporting…
                      </>
                    ) : (
                      <>
                        <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                        Download Audio
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyScript}
                    disabled={!dialogue.length}
                    className="w-full sm:w-auto min-h-[48px] sm:min-h-[44px] ribbon-btn inline-flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
                  >
                    {copiedScript ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[var(--color-success)]" strokeWidth={1.75} />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                        Copy Script
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Reactive Host Mascots */}
              <SamvaadMascots
                className="pt-3.5 pb-1"
                hostAName={SPEAKERS.find((s) => s.id === hostASpeaker)?.name ?? "Mohit"}
                hostBName={SPEAKERS.find((s) => s.id === hostBSpeaker)?.name ?? "Ritu"}
                activeSpeaker={
                  activePlayIndex !== null
                    ? dialogue[activePlayIndex]?.speaker ?? null
                    : null
                }
                mode={
                  activePlayIndex !== null
                    ? "speaking"
                    : isGeneratingScript || isAskingHosts
                    ? "thinking"
                    : isRecording || isAskRecording
                    ? "listening"
                    : "idle"
                }
                emotionText={
                  activePlayIndex !== null
                    ? `${dialogue[activePlayIndex]?.emotion ?? ""} ${dialogue[activePlayIndex]?.text ?? ""}`
                    : undefined
                }
                onTapHost={(speaker) => {
                  const idx = dialogue.findIndex((t) => t.speaker === speaker);
                  if (idx !== -1 && activePlayIndex === null) {
                    void handlePlaySingle(idx);
                  }
                }}
              />

              {/* Interactive "Ask the Hosts" Mid-Episode Q&A */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleAskHosts();
                }}
                className="mt-2.5 flex items-center gap-2"
              >
                <div className="ribbon-well flex-1 flex items-center px-2.5">
                  <input
                    type="text"
                    value={hostQuestion}
                    onChange={(e) => setHostQuestion(e.target.value)}
                    placeholder="Ask the hosts a follow-up question…"
                    aria-label="Ask the hosts a follow-up question"
                    className="w-full bg-transparent py-2 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAskMicToggle}
                  disabled={isAskingHosts}
                  aria-label={isAskRecording ? "Stop question recording" : "Ask with voice"}
                  className={`min-h-[40px] px-3 rounded-[var(--radius-part)] border inline-flex items-center gap-1.5 text-xs cursor-pointer transition-[border-color,color] duration-[var(--dur-micro)] ${
                    isAskRecording
                      ? "border-[var(--color-accent)] text-[var(--color-accent)] bg-[var(--color-paper)]"
                      : "border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink-2)] hover:border-[var(--color-accent)]"
                  }`}
                >
                  {isAskRecording ? (
                    <Square className="h-3.5 w-3.5" strokeWidth={1.75} />
                  ) : (
                    <Mic className="h-3.5 w-3.5" strokeWidth={1.75} />
                  )}
                </button>
                <button
                  type="submit"
                  disabled={!hostQuestion.trim() || isAskingHosts}
                  className="ribbon-btn ribbon-btn--primary min-h-[40px] px-4 text-xs inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  {isAskingHosts ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                      Replying…
                    </>
                  ) : (
                    "Ask"
                  )}
                </button>
              </form>

              {/* 10-Language Sarvam Translate Bar */}
              {dialogue.length > 0 && (
                <div className="py-3 -mx-4 px-4 sm:mx-0 sm:px-0 border-b border-[var(--color-rule)] flex items-center gap-2 overflow-x-auto snap-x">
                  <span className="text-xs text-[var(--color-muted)] inline-flex items-center gap-1.5 shrink-0 pr-1">
                    <Languages className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Translate:
                  </span>
                  {LANGUAGES.map((lang) => {
                    const isCurrent = languageCode === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        aria-pressed={isCurrent}
                        disabled={isTranslating}
                        onClick={() => handleTranslateDialogue(lang.code)}
                        className={`min-h-[36px] text-xs px-3 py-1.5 rounded-[var(--radius-part)] shrink-0 snap-start border cursor-pointer transition-[background-color,border-color,color] duration-[var(--dur-micro)] disabled:opacity-50 ${
                          isCurrent
                            ? "bg-[var(--color-accent-soft)] text-[var(--color-ink)] border-[var(--color-accent)]"
                            : "bg-[var(--color-paper)] text-[var(--color-muted)] border-[var(--color-rule)] hover:text-[var(--color-ink)] hover:border-[var(--metal-hi)]"
                        }`}
                      >
                        {lang.label}
                      </button>
                    );
                  })}
                  {isTranslating && (
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin text-[var(--color-accent)] shrink-0"
                      strokeWidth={1.75}
                    />
                  )}
                </div>
              )}

              {/* Sarvam Prism Calibrated Script Quality Bar */}
              {dialogue.length > 0 && (isEvaluatingPrism || prismEval) && (
                <div className="py-2.5 border-b border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[var(--color-muted)]">
                    Sarvam Prism Check
                  </span>
                  {isEvaluatingPrism ? (
                    <span className="text-[var(--color-muted)] inline-flex items-center gap-1.5">
                      <Loader2 className="h-3 w-3 animate-spin" strokeWidth={1.75} />
                      Scoring dialogue…
                    </span>
                  ) : prismEval ? (
                    <div className="flex flex-wrap items-center gap-3 font-mono-tech text-[11px]">
                      <span className="text-[var(--color-ink)]">
                        Naturalness:{" "}
                        <strong className="text-[var(--color-success)]">
                          {Math.round(prismEval.naturalness * 100)}%
                        </strong>
                      </span>
                      <span className="text-[var(--color-ink)]">
                        Quality:{" "}
                        <strong className="text-[var(--color-accent)] capitalize">
                          {prismEval.qualityLabel}
                        </strong>
                      </span>
                      <span className="text-[var(--color-muted)] capitalize">
                        Vibe: {prismEval.vibe}
                      </span>
                    </div>
                  ) : null}
                </div>
              )}

              {/* Studio Transport Deck */}
              {dialogue.length > 0 && (
                <div className="my-3 p-3.5 rounded-[var(--radius-part)] border border-[var(--color-rule)] bg-[var(--color-paper)] flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                          activePlayIndex !== null
                            ? "bg-[var(--color-accent)] animate-pulse"
                            : isSynthesizingAll
                              ? "bg-[var(--color-accent)] animate-ping"
                              : "bg-[var(--color-rule)]"
                        }`}
                      />
                      <span className="text-xs font-medium text-[var(--color-ink)] truncate">
                        {isSynthesizingAll
                          ? "Synthesizing episode audio…"
                          : activePlayIndex !== null
                            ? `Playing: ${dialogue[activePlayIndex]?.speakerName} (Turn ${activePlayIndex + 1}/${dialogue.length})`
                            : `${synthesizedCount}/${dialogue.length} turns voiced · Ready`}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={activePlayIndex === null || activePlayIndex <= 0}
                        onClick={() =>
                          activePlayIndex !== null &&
                          activePlayIndex > 0 &&
                          handlePlaySingle(activePlayIndex - 1)
                        }
                        className="px-2 py-1 text-[11px] font-mono-tech rounded-[var(--radius-part)] border border-[var(--color-rule)] text-[var(--color-muted)] hover:text-[var(--color-ink)] disabled:opacity-35 cursor-pointer"
                      >
                        Prev
                      </button>
                      <button
                        type="button"
                        disabled={
                          activePlayIndex === null ||
                          activePlayIndex >= dialogue.length - 1
                        }
                        onClick={() =>
                          activePlayIndex !== null &&
                          activePlayIndex < dialogue.length - 1 &&
                          handlePlaySingle(activePlayIndex + 1)
                        }
                        className="px-2 py-1 text-[11px] font-mono-tech rounded-[var(--radius-part)] border border-[var(--color-rule)] text-[var(--color-muted)] hover:text-[var(--color-ink)] disabled:opacity-35 cursor-pointer"
                      >
                        Next
                      </button>
                    </div>
                  </div>

                  <div className="h-1.5 w-full rounded-full bg-[var(--color-rule)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--color-accent)] transition-[width] duration-300"
                      style={{
                        width:
                          activePlayIndex !== null
                            ? `${((activePlayIndex + 1) / dialogue.length) * 100}%`
                            : `${(synthesizedCount / dialogue.length) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Dialogue Turns on Hairlines */}
              <div className="flex-1 flex flex-col">
                {!dialogue.length ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center px-4 py-10 sm:px-6 sm:py-16">
                    <div className="h-12 w-12 rounded-[var(--radius-part)] border border-[var(--color-rule)] bg-[var(--color-paper)] flex items-center justify-center mb-4">
                      <Volume2 className="h-5 w-5 text-[var(--color-muted)]" strokeWidth={1.75} />
                    </div>
                    <p className="text-sm font-medium text-[var(--color-ink)]">
                      Ready to record your first episode
                    </p>
                    <p className="text-xs text-[var(--color-muted)] mt-1.5 max-w-sm leading-relaxed">
                      Pick a story preset or enter your own topic on the left, then select{" "}
                      <span className="text-[var(--color-accent)]">Create Podcast</span>.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--color-rule)]">
                    {dialogue.map((turn, idx) => {
                      const isActive = activePlayIndex === idx;
                      const isHostA = turn.speaker === "A";
                      return (
                        <article
                          key={idx}
                          className={`py-4 px-3 -mx-3 rounded-[var(--radius-part)] transition-[background-color] duration-[var(--dur-micro)] ${
                            isActive ? "bg-[var(--color-accent-soft)]" : ""
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3 mb-2">
                            <div className="flex items-baseline gap-2.5">
                              <span
                                className={`text-sm font-medium ${
                                  isHostA
                                    ? "text-[var(--color-accent)]"
                                    : "text-[var(--color-ink)]"
                                }`}
                              >
                                {turn.speakerName}
                              </span>
                              <span className="text-xs text-[var(--color-muted)]">
                                {turn.emotion}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingIndex(editingIndex === idx ? null : idx)
                                }
                                className={`min-h-[36px] text-xs font-medium inline-flex items-center px-2.5 py-1.5 rounded-[var(--radius-part)] border cursor-pointer transition-[color,border-color,background-color] duration-[var(--dur-micro)] ${
                                  editingIndex === idx
                                    ? "bg-[var(--color-accent-soft)] border-[var(--color-accent)] text-[var(--color-accent)]"
                                    : "bg-[var(--color-paper)] border-[var(--color-rule)] text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                                }`}
                              >
                                {editingIndex === idx ? "Done" : "Edit"}
                              </button>
                              <button
                                type="button"
                                onClick={() => handlePlaySingle(idx)}
                                className="min-h-[36px] text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-accent)] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-part)] border border-[var(--color-rule)] bg-[var(--color-paper)] cursor-pointer transition-[color,border-color] duration-[var(--dur-micro)] shrink-0"
                              >
                                <Play className="h-3 w-3" strokeWidth={1.75} />
                                {turn.audioBase64 ? "Replay" : "Speak"}
                              </button>
                            </div>
                          </div>
                          {editingIndex === idx ? (
                            <div className="space-y-2.5">
                              <textarea
                                rows={3}
                                maxLength={500}
                                value={turn.text}
                                onChange={(e) => {
                                  const nextText = e.target.value;
                                  setDialogue((prev) =>
                                    prev.map((t, i) =>
                                      i === idx
                                        ? {
                                            ...t,
                                            text: nextText,
                                            audioBase64: undefined,
                                          }
                                        : t
                                    )
                                  );
                                }}
                                className="w-full ribbon-well px-3 py-2 text-sm text-[var(--color-ink)] focus:outline-none resize-y"
                              />
                              <div className="flex flex-wrap gap-1.5">
                                {EXPRESSIVE_TAGS.slice(0, 8).map((item) => (
                                  <button
                                    key={item.tag}
                                    type="button"
                                    onClick={() => {
                                      setDialogue((prev) =>
                                        prev.map((t, i) => {
                                          if (i !== idx) return t;
                                          const updatedText =
                                            item.kind === "emotion"
                                              ? `${item.tag}${t.text.replace(/^<[a-z]+>/, "")}`
                                              : `${t.text} ${item.tag}`;
                                          return {
                                            ...t,
                                            text: updatedText,
                                            audioBase64: undefined,
                                          };
                                        })
                                      );
                                    }}
                                    className="text-[11px] font-mono-tech px-2 py-0.5 rounded-[var(--radius-part)] border border-[var(--color-rule)] bg-[var(--color-paper)] hover:border-[var(--color-accent)] text-[var(--color-ink-2)] cursor-pointer"
                                  >
                                    {item.tag}
                                  </button>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <p className="text-[var(--text-md)] text-[var(--color-ink-2)] leading-relaxed">
                              {turn.text}
                            </p>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
            )}
          </div>
        ) : (
          /* Voice Lab Tab */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
            <section
              aria-label="Bulbul voice stress-test lab"
              className="lg:col-span-7 ribbon-panel p-4 sm:p-6 space-y-5"
            >
              <div>
                <h2 className="font-display text-[var(--text-xl)] text-[var(--color-ink)]">
                  Try & Compare Voices
                </h2>
                <p className="text-xs text-[var(--color-muted)] mt-1">
                  Evaluate speakers, regional accents, code-mixed Hinglish, and pace on{" "}
                  <code className="font-mono-tech text-[var(--color-accent)]">
                    {ttsModelBadge}
                  </code>
                </p>
              </div>

              <div>
                <div className="mb-3">
                  <span className="block text-[11px] font-mono-tech uppercase tracking-[0.06em] text-[var(--color-muted)] mb-1.5">
                    1-Click Edge-Case Suite
                  </span>
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
                    {LAB_STRESS_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setLabText(preset.text);
                          setLabLang(preset.languageCode);
                          setLabAudio(null);
                          setLabAudioB(null);
                          setLabMeta(null);
                          setLabMetaB(null);
                          setLabVerifyA(null);
                          setLabVerifyB(null);
                          setAbVote(null);
                        }}
                        className="shrink-0 whitespace-nowrap text-[11px] font-medium px-2.5 py-1.5 rounded-[var(--radius-part)] border border-[var(--color-rule)] bg-[var(--color-paper)] hover:border-[var(--color-accent)] text-[var(--color-ink-2)] cursor-pointer transition-[border-color] duration-[var(--dur-micro)]"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-baseline justify-between mb-2">
                  <label
                    htmlFor="lab-text"
                    className="block text-sm font-medium text-[var(--color-ink-2)]"
                  >
                    Test utterance
                  </label>
                  <span className="text-xs font-mono-tech text-[var(--color-muted)]">
                    {labText.length}/500
                  </span>
                </div>
                <div className="ribbon-well p-1">
                  <textarea
                    id="lab-text"
                    rows={4}
                    maxLength={500}
                    value={labText}
                    onChange={(e) => setLabText(e.target.value)}
                    className="w-full bg-transparent px-3 py-2 text-base sm:text-sm text-[var(--color-ink)] focus:outline-none resize-y"
                  />
                </div>
                <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
                  {EXPRESSIVE_TAGS.map((item) => (
                    <button
                      key={item.tag}
                      type="button"
                      onClick={() => insertLabTag(item.tag, item.kind)}
                      className="shrink-0 whitespace-nowrap text-[11px] font-mono-tech px-2 py-1 rounded-[var(--radius-part)] border border-[var(--color-rule)] bg-[var(--color-paper)] hover:border-[var(--color-accent)] text-[var(--color-ink-2)] cursor-pointer transition-[border-color] duration-[var(--dur-micro)]"
                    >
                      {item.tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    id="lab-lang-label"
                    htmlFor="lab-lang"
                    className="block text-xs font-medium text-[var(--color-muted)] mb-1.5"
                  >
                    Language
                  </label>
                  <RibbonSelect
                    id="lab-lang"
                    labelId="lab-lang-label"
                    value={labLang}
                    onChange={setLabLang}
                    options={LANGUAGES.map((l) => ({
                      value: l.code,
                      label: l.label,
                      hint: l.nativeLabel,
                    }))}
                  />
                </div>

                <div>
                  <label
                    id="lab-speaker-label"
                    htmlFor="lab-speaker"
                    className="block text-xs font-medium text-[var(--color-muted)] mb-1.5"
                  >
                    Speaker Persona
                  </label>
                  <RibbonSelect
                    id="lab-speaker"
                    labelId="lab-speaker-label"
                    value={labSpeaker}
                    onChange={setLabSpeaker}
                    options={SPEAKERS.map((s) => ({
                      value: s.id,
                      label: s.name,
                      hint: s.role,
                    }))}
                  />
                </div>

                <div>
                  <div className="flex items-baseline justify-between mb-2">
                    <label
                      htmlFor="lab-pace"
                      className="text-xs font-medium text-[var(--color-muted)]"
                    >
                      Pace
                    </label>
                    <span className="text-xs font-mono-tech text-[var(--color-ink)]">
                      {labPace.toFixed(2)}x
                    </span>
                  </div>
                  <input
                    id="lab-pace"
                    type="range"
                    min={0.5}
                    max={2.0}
                    step={0.05}
                    value={labPace}
                    onChange={(e) => setLabPace(parseFloat(e.target.value))}
                    className="ribbon-fader mt-1.5"
                  />
                </div>

                <div>
                  <div className="flex items-baseline justify-between mb-2">
                    <label
                      htmlFor="lab-pitch"
                      className="text-xs font-medium text-[var(--color-muted)]"
                    >
                      Pitch
                    </label>
                    <span className="text-xs font-mono-tech text-[var(--color-ink)]">
                      {labPitch > 0 ? `+${labPitch.toFixed(2)}` : labPitch.toFixed(2)}
                    </span>
                  </div>
                  <input
                    id="lab-pitch"
                    type="range"
                    min={-0.5}
                    max={0.5}
                    step={0.05}
                    value={labPitch}
                    onChange={(e) => setLabPitch(parseFloat(e.target.value))}
                    className="ribbon-fader mt-1.5"
                  />
                </div>
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleLabTest}
                  disabled={isLabLoading || !labText.trim()}
                  className="w-full sm:w-auto ribbon-btn ribbon-btn--primary min-h-[48px] inline-flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-50 cursor-pointer"
                >
                  {isLabLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                      Synthesizing A…
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4" strokeWidth={1.75} />
                      Play Voice A
                    </>
                  )}
                </button>

                <div className="min-w-[200px] flex-1 sm:flex-initial">
                  <span id="lab-speaker-b-label" className="sr-only">
                    Compare Voice B
                  </span>
                  <RibbonSelect
                    id="lab-speaker-b"
                    labelId="lab-speaker-b-label"
                    value={labSpeakerB}
                    onChange={setLabSpeakerB}
                    options={SPEAKERS.map((s) => ({
                      value: s.id,
                      label: `vs ${s.name}`,
                      hint: s.role,
                    }))}
                  />
                </div>

                <button
                  type="button"
                  onClick={handleLabTestB}
                  disabled={isLabBLoading || !labText.trim()}
                  className="w-full sm:w-auto ribbon-btn min-h-[48px] inline-flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-50 cursor-pointer"
                >
                  {isLabBLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                      Synthesizing B…
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4" strokeWidth={1.75} />
                      Play Voice B
                    </>
                  )}
                </button>
              </div>

              {(labAudio || labAudioB) && (
                <div className="pt-4 border-t border-[var(--color-rule)] space-y-4">
                  {labAudio && (
                    <div className="p-3 rounded-[var(--radius-part)] border border-[var(--color-rule)] bg-[var(--color-paper)] space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-tech text-[var(--color-muted)]">
                          <span className="text-[var(--color-ink)] font-medium">
                            Take A ({labSpeaker})
                          </span>
                          {labMeta?.latencyMs !== undefined && (
                            <span>{labMeta.latencyMs}ms</span>
                          )}
                          {labMeta?.durationSec !== undefined && labMeta.durationSec > 0 && (
                            <span>{labMeta.durationSec.toFixed(2)}s WAV</span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => verifyLabAudio("A")}
                          disabled={isVerifyingA}
                          className="min-h-[30px] px-2.5 py-1 text-[11px] font-mono-tech rounded-[var(--radius-part)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] hover:border-[var(--color-accent)] text-[var(--color-ink-2)] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          {isVerifyingA ? (
                            <>
                              <Loader2 className="h-3 w-3 animate-spin" strokeWidth={1.75} />
                              Verifying…
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="h-3 w-3 text-[var(--color-accent)]" strokeWidth={1.75} />
                              Verify STT
                            </>
                          )}
                        </button>
                      </div>
                      <audio
                        controls
                        src={`data:audio/wav;base64,${labAudio}`}
                        className="w-full"
                      />
                      {labMeta?.requestId && (
                        <p className="text-[11px] font-mono-tech text-[var(--color-muted)]">
                          request_id: {labMeta.requestId}
                        </p>
                      )}
                      {labMeta?.warnings && labMeta.warnings.length > 0 && (
                        <p className="text-xs text-[var(--color-accent)]">
                          Warnings: {labMeta.warnings.join(" · ")}
                        </p>
                      )}
                      {labVerifyA && (
                        <div className="pt-2 border-t border-[var(--color-rule)] space-y-1 text-xs">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[10px] font-mono-tech uppercase px-2 py-0.5 rounded-[var(--radius-pill)] border ${
                                labVerifyA.status === "Pass"
                                  ? "border-[var(--color-success)] text-[var(--color-success)]"
                                  : labVerifyA.status === "Warn"
                                    ? "border-[var(--color-accent)] text-[var(--color-accent)]"
                                    : "border-[var(--color-error)] text-[var(--color-error)]"
                              }`}
                            >
                              {labVerifyA.status}
                            </span>
                            <span className="font-mono-tech text-[11px] text-[var(--color-ink-2)]">
                              {labVerifyA.matchPct}% word match (Saaras v3)
                            </span>
                          </div>
                          <p className="text-[11px] text-[var(--color-muted)]">
                            STT: &ldquo;{labVerifyA.transcript || "empty"}&rdquo;
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {labAudioB && (
                    <div className="p-3 rounded-[var(--radius-part)] border border-[var(--color-rule)] bg-[var(--color-paper)] space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-tech text-[var(--color-muted)]">
                          <span className="text-[var(--color-ink)] font-medium">
                            Take B ({labSpeakerB})
                          </span>
                          {labMetaB?.latencyMs !== undefined && (
                            <span>{labMetaB.latencyMs}ms</span>
                          )}
                          {labMetaB?.durationSec !== undefined && labMetaB.durationSec > 0 && (
                            <span>{labMetaB.durationSec.toFixed(2)}s WAV</span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => verifyLabAudio("B")}
                          disabled={isVerifyingB}
                          className="min-h-[30px] px-2.5 py-1 text-[11px] font-mono-tech rounded-[var(--radius-part)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] hover:border-[var(--color-accent)] text-[var(--color-ink-2)] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          {isVerifyingB ? (
                            <>
                              <Loader2 className="h-3 w-3 animate-spin" strokeWidth={1.75} />
                              Verifying…
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="h-3 w-3 text-[var(--color-accent)]" strokeWidth={1.75} />
                              Verify STT
                            </>
                          )}
                        </button>
                      </div>
                      <audio
                        controls
                        src={`data:audio/wav;base64,${labAudioB}`}
                        className="w-full"
                      />
                      {labMetaB?.requestId && (
                        <p className="text-[11px] font-mono-tech text-[var(--color-muted)]">
                          request_id: {labMetaB.requestId}
                        </p>
                      )}
                      {labMetaB?.warnings && labMetaB.warnings.length > 0 && (
                        <p className="text-xs text-[var(--color-accent)]">
                          Warnings: {labMetaB.warnings.join(" · ")}
                        </p>
                      )}
                      {labVerifyB && (
                        <div className="pt-2 border-t border-[var(--color-rule)] space-y-1 text-xs">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[10px] font-mono-tech uppercase px-2 py-0.5 rounded-[var(--radius-pill)] border ${
                                labVerifyB.status === "Pass"
                                  ? "border-[var(--color-success)] text-[var(--color-success)]"
                                  : labVerifyB.status === "Warn"
                                    ? "border-[var(--color-accent)] text-[var(--color-accent)]"
                                    : "border-[var(--color-error)] text-[var(--color-error)]"
                              }`}
                            >
                              {labVerifyB.status}
                            </span>
                            <span className="font-mono-tech text-[11px] text-[var(--color-ink-2)]">
                              {labVerifyB.matchPct}% word match (Saaras v3)
                            </span>
                          </div>
                          <p className="text-[11px] text-[var(--color-muted)]">
                            STT: &ldquo;{labVerifyB.transcript || "empty"}&rdquo;
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {labAudio && labAudioB && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-xs text-[var(--color-muted)]">
                        A/B Preference Vote:
                      </span>
                      <div className="flex items-center gap-1.5">
                        {(["A", "Tie", "B"] as const).map((choice) => (
                          <button
                            key={choice}
                            type="button"
                            onClick={() => setAbVote(choice)}
                            className={`min-h-[32px] px-3 py-1 text-xs font-mono-tech rounded-[var(--radius-part)] border cursor-pointer transition-colors ${
                              abVote === choice
                                ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-ink)] font-medium"
                                : "border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                            }`}
                          >
                            {choice === "Tie" ? "Tie" : `Prefer ${choice}`}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>

            <div className="lg:col-span-5 space-y-5">
              <section
                aria-label="Instant voice cloning"
                className="ribbon-panel p-4 sm:p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-[var(--text-lg)] text-[var(--color-ink)]">
                      Clone Your Voice
                    </h3>
                    <p className="text-xs text-[var(--color-muted)] mt-1">
                      Record or upload a clean 5–15s clip, then speak the test text in any Indian language.
                    </p>
                  </div>
                  <span className="shrink-0 text-[10px] font-mono-tech uppercase tracking-[0.06em] px-2 py-0.5 rounded-[var(--radius-pill)] border border-[var(--color-rule)] text-[var(--color-accent)]">
                    Beta
                  </span>
                </div>

                <input
                  ref={cloneInputRef}
                  type="file"
                  accept="audio/*"
                  onChange={handleCloneFileChange}
                  className="hidden"
                />

                <VoiceAssistantWidget
                  title="Voice Sample"
                  idleLabel={cloneClipName ? `Ready: ${cloneClipName}` : "Tap mic to record 5–15s"}
                  label="Recording… tap to stop"
                  active={isCloneRecording}
                  onToggle={handleCloneRecordToggle}
                />

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => cloneInputRef.current?.click()}
                    className="min-h-[40px] px-3 py-1.5 text-xs rounded-[var(--radius-part)] border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink-2)] hover:border-[var(--color-accent)] inline-flex items-center gap-1.5 cursor-pointer transition-[border-color] duration-[var(--dur-micro)]"
                  >
                    <FileUp className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Or upload audio clip
                  </button>

                  {cloneClipName && (
                    <span className="text-[11px] font-mono-tech text-[var(--color-success)] truncate max-w-[180px]">
                      {cloneClipName}
                    </span>
                  )}
                </div>

                <label className="flex items-start gap-2 text-xs text-[var(--color-muted)] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={cloneConsent}
                    onChange={(e) => setCloneConsent(e.target.checked)}
                    className="mt-0.5 accent-[var(--color-accent)]"
                  />
                  <span>
                    I confirm this is my voice or I have permission to clone it.
                  </span>
                </label>

                <button
                  type="button"
                  onClick={handleCloneSpeak}
                  disabled={!cloneClip || !cloneConsent || !labText.trim() || isCloning}
                  className="w-full ribbon-btn ribbon-btn--primary min-h-[44px] inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {isCloning ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                      Cloning &amp; Speaking…
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4" strokeWidth={1.75} />
                      Speak in Cloned Voice
                    </>
                  )}
                </button>

                {cloneAudio && (
                  <div className="pt-3 border-t border-[var(--color-rule)] space-y-1.5">
                    <span className="text-[11px] font-mono-tech text-[var(--color-muted)]">
                      Cloned Output ({labLang})
                    </span>
                    <audio
                      controls
                      src={`data:audio/wav;base64,${cloneAudio}`}
                      className="w-full"
                    />
                    {cloneRequestId && (
                      <p className="text-[11px] font-mono-tech text-[var(--color-muted)]">
                        request_id: {cloneRequestId}
                      </p>
                    )}
                  </div>
                )}
              </section>

              <section
                aria-label="Beta tester feedback notes"
                className="ribbon-panel p-4 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-[var(--text-lg)] text-[var(--color-ink)]">
                    Notes on the voices
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleCopyNotes}
                      className="min-h-[36px] px-2.5 text-xs text-[var(--color-muted)] hover:text-[var(--color-ink)] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedNotes ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[var(--color-success)]" strokeWidth={1.75} />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                          Copy report
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadNotes}
                      className="min-h-[36px] px-2.5 text-xs rounded-[var(--radius-part)] border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink-2)] hover:border-[var(--color-accent)] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Download .md
                    </button>
                  </div>
                </div>
                <p className="text-xs text-[var(--color-muted)] leading-relaxed">
                  Jot down voice naturalness, code-mixing accuracy, or pronunciation observations
                  while testing, then submit to Sarvam&apos;s feedback form.
                </p>
                <div className="ribbon-well p-1">
                  <textarea
                    rows={6}
                    value={betaNotes}
                    onChange={(e) => setBetaNotes(e.target.value)}
                    placeholder="- Hinglish pronunciation on 'UPI' was crisp...&#10;- Pace at 1.1x feels most natural for conversational dialogue..."
                    className="w-full bg-transparent px-3 py-2 text-base sm:text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline-none resize-y"
                  />
                </div>
                <div className="flex justify-between text-xs font-mono-tech text-[var(--color-muted)]">
                  <span>{betaNotes.length} chars</span>
                  <span>{betaNotes.trim() ? betaNotes.trim().split(/\r?\n/).length : 0} lines</span>
                </div>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
