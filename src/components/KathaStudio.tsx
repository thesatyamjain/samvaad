"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Mic2,
  Sparkles,
  Play,
  Square,
  Languages,
  Volume2,
  Loader2,
  Sliders,
  Radio,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { LANGUAGES, SPEAKERS, STORY_PRESETS, type StoryPreset } from "@/lib/presets";
import type { DialogueTurn } from "@/lib/sarvam";

interface AudioTurn extends DialogueTurn {
  audioBase64?: string;
  modelUsed?: string;
}

export default function KathaStudio() {
  const [activeTab, setActiveTab] = useState<"studio" | "voicelab">("studio");

  // Studio state
  const [topic, setTopic] = useState(STORY_PRESETS[0].topic);
  const [tone, setTone] = useState<StoryPreset["tone"]>(STORY_PRESETS[0].tone);
  const [languageCode, setLanguageCode] = useState("hi-IN");
  const [hostASpeaker, setHostASpeaker] = useState("shubh");
  const [hostBSpeaker, setHostBSpeaker] = useState("ritu");
  const [pace, setPace] = useState(1.0);

  const [dialogue, setDialogue] = useState<AudioTurn[]>([]);
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSynthesizingAll, setIsSynthesizingAll] = useState(false);
  const [activePlayIndex, setActivePlayIndex] = useState<number | null>(null);
  const [ttsModelBadge, setTtsModelBadge] = useState<string>("bulbul:v3");
  const [error, setError] = useState<string | null>(null);

  // Voice Lab state
  const [labText, setLabText] = useState(
    "Namaste! Welcome to Katha Studio — testing expressive Indian voices with Sarvam AI."
  );
  const [labLang, setLabLang] = useState("hi-IN");
  const [labSpeaker, setLabSpeaker] = useState("ritu");
  const [labPace, setLabPace] = useState(1.0);
  const [labAudio, setLabAudio] = useState<string | null>(null);
  const [isLabLoading, setIsLabLoading] = useState(false);
  const [betaNotes, setBetaNotes] = useState("");

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopFlagRef = useRef(false);

  useEffect(() => {
    return () => {
      stopFlagRef.current = true;
      audioRef.current?.pause();
    };
  }, []);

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

  const handleGenerateScript = async () => {
    stopPlayback();
    setError(null);
    setIsGeneratingScript(true);
    try {
      const hostA = SPEAKERS.find((s) => s.id === hostASpeaker)?.name ?? "Shubh";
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
        }),
      });
      const data = await safeJson(res);
      if (!res.ok) throw new Error(data.error || "Script generation failed");
      setDialogue(data.dialogue);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleTranslateDialogue = async (targetCode: string) => {
    if (!dialogue.length) {
      setLanguageCode(targetCode);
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
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Translation failed");

      setLanguageCode(targetCode);
      setDialogue((prev) =>
        prev.map((turn, i) => ({
          ...turn,
          text: data.translated[i] || turn.text,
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
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "TTS failed");
    if (data.modelUsed) setTtsModelBadge(data.modelUsed);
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
      for (let i = 0; i < updated.length; i++) {
        if (stopFlagRef.current) break;
        const synthesized = await synthesizeTurn(updated[i]);
        updated[i] = synthesized;
        setDialogue([...updated]);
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

  const handleLabTest = async () => {
    stopPlayback();
    setError(null);
    setIsLabLoading(true);
    try {
      const res = await fetch("/api/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: labText,
          languageCode: labLang,
          speaker: labSpeaker,
          pace: labPace,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "TTS synthesis failed");
      if (data.modelUsed) setTtsModelBadge(data.modelUsed);
      setLabAudio(data.audioBase64);
      await playBase64(data.audioBase64);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Voice Lab error");
    } finally {
      setIsLabLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Bar */}
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/20">
              <Radio className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight">Katha Studio</h1>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  Beta Testers Track
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Multilingual Two-Host Audio Studio &amp; Bulbul Voice Lab
              </p>
            </div>
          </div>

          {/* Sarvam Products Active Pills */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-300 flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Sarvam 105B
            </span>
            <span className="px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-300 flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Sarvam Translate
            </span>
            <span className="px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-amber-300 flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-amber-400" />
              {ttsModelBadge}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Mode Switcher */}
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => setActiveTab("studio")}
            className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition ${
              activeTab === "studio"
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                : "bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800"
            }`}
          >
            <Mic2 className="h-4 w-4" />
            Podcast Studio
          </button>
          <button
            onClick={() => setActiveTab("voicelab")}
            className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition ${
              activeTab === "voicelab"
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                : "bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800"
            }`}
          >
            <Sliders className="h-4 w-4" />
            Voice Lab (Beta Eval)
          </button>
        </div>

        {error && (
          <div className="mb-6 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {activeTab === "studio" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Controls */}
            <section className="lg:col-span-5 space-y-5 bg-slate-900/60 border border-slate-800 rounded-2xl p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  1-Click Demo Presets
                </p>
                <div className="flex flex-wrap gap-2">
                  {STORY_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => applyPreset(preset)}
                      className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
                    >
                      {preset.title}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-200 mb-1.5">
                  Topic, Article, or Story Prompt
                </label>
                <textarea
                  rows={4}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Paste any topic, news, or story..."
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/60"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Language
                  </label>
                  <select
                    value={languageCode}
                    onChange={(e) => setLanguageCode(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-slate-100"
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.label} ({l.nativeLabel})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Tone
                  </label>
                  <select
                    value={tone}
                    onChange={(e) =>
                      setTone(e.target.value as StoryPreset["tone"])
                    }
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-slate-100"
                  >
                    <option value="engaging">Engaging</option>
                    <option value="debate">Friendly Debate</option>
                    <option value="storytelling">Storytelling</option>
                    <option value="educational">Educational</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Host A Voice
                  </label>
                  <select
                    value={hostASpeaker}
                    onChange={(e) => setHostASpeaker(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-slate-100"
                  >
                    {SPEAKERS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} — {s.role}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Host B Voice
                  </label>
                  <select
                    value={hostBSpeaker}
                    onChange={(e) => setHostBSpeaker(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-slate-100"
                  >
                    {SPEAKERS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} — {s.role}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Voice Pace</span>
                  <span>{pace.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={0.75}
                  max={1.35}
                  step={0.05}
                  value={pace}
                  onChange={(e) => setPace(parseFloat(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              <button
                onClick={handleGenerateScript}
                disabled={isGeneratingScript || !topic.trim()}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 transition cursor-pointer"
              >
                {isGeneratingScript ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Writing with Sarvam 105B...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate 2-Host Script
                  </>
                )}
              </button>
            </section>

            {/* Right Script & Audio Player */}
            <section className="lg:col-span-7 bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                  <h2 className="text-base font-semibold">
                    Episode Script &amp; Audio
                  </h2>
                  <p className="text-xs text-slate-400">
                    Translate instantly with Sarvam Translate, then voice with{" "}
                    {ttsModelBadge}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {activePlayIndex !== null || isSynthesizingAll ? (
                    <button
                      onClick={stopPlayback}
                      className="px-3.5 py-2 rounded-xl bg-red-500/20 text-red-300 border border-red-500/40 text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Square className="h-3.5 w-3.5" />
                      Stop
                    </button>
                  ) : (
                    <button
                      onClick={handlePlayAll}
                      disabled={!dialogue.length}
                      className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Play Full Episode
                    </button>
                  )}
                </div>
              </div>

              {/* Quick Language Switcher using Sarvam Translate */}
              {dialogue.length > 0 && (
                <div className="py-3 border-b border-slate-800/80 flex items-center gap-2 overflow-x-auto">
                  <span className="text-xs text-slate-400 flex items-center gap-1 shrink-0">
                    <Languages className="h-3.5 w-3.5" />
                    Translate:
                  </span>
                  {LANGUAGES.slice(0, 6).map((lang) => (
                    <button
                      key={lang.code}
                      disabled={isTranslating}
                      onClick={() => handleTranslateDialogue(lang.code)}
                      className={`text-xs px-2.5 py-1 rounded-lg shrink-0 border transition ${
                        languageCode === lang.code
                          ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                          : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                  {isTranslating && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-400 shrink-0" />
                  )}
                </div>
              )}

              {/* Dialogue Turns */}
              <div className="mt-4 space-y-3 flex-1">
                {!dialogue.length ? (
                  <div className="h-64 flex flex-col items-center justify-center text-center text-slate-500 px-6">
                    <Volume2 className="h-10 w-10 mb-3 opacity-40" />
                    <p className="text-sm font-medium text-slate-300">
                      Ready to record your first episode
                    </p>
                    <p className="text-xs mt-1 max-w-sm">
                      Pick a 1-click preset or enter any topic, then click{" "}
                      <span className="text-amber-400">
                        Generate 2-Host Script
                      </span>
                      .
                    </p>
                  </div>
                ) : (
                  dialogue.map((turn, idx) => {
                    const isActive = activePlayIndex === idx;
                    const isHostA = turn.speaker === "A";
                    return (
                      <div
                        key={idx}
                        className={`p-3.5 rounded-xl border transition ${
                          isActive
                            ? "bg-amber-500/10 border-amber-500/50"
                            : "bg-slate-950/70 border-slate-800/80"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                                isHostA
                                  ? "bg-sky-500/15 text-sky-300"
                                  : "bg-purple-500/15 text-purple-300"
                              }`}
                            >
                              {turn.speakerName}
                            </span>
                            <span className="text-[11px] text-slate-500">
                              {turn.emotion}
                            </span>
                          </div>
                          <button
                            onClick={() => handlePlaySingle(idx)}
                            className="text-xs text-slate-300 hover:text-amber-400 flex items-center gap-1 cursor-pointer"
                          >
                            <Play className="h-3 w-3" />
                            {turn.audioBase64 ? "Replay" : "Speak"}
                          </button>
                        </div>
                        <p className="text-sm text-slate-200 leading-relaxed">
                          {turn.text}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>
        ) : (
          /* Voice Lab Tab */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div>
                <h2 className="text-base font-semibold">
                  Bulbul Voice Stress-Test Lab
                </h2>
                <p className="text-xs text-slate-400">
                  Test speakers, regional accents, code-mixed Hinglish, and pace
                  on <code className="text-amber-300">{ttsModelBadge}</code>
                </p>
              </div>

              <textarea
                rows={4}
                value={labText}
                onChange={(e) => setLabText(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-slate-100"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    Language
                  </label>
                  <select
                    value={labLang}
                    onChange={(e) => setLabLang(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm"
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    Speaker
                  </label>
                  <select
                    value={labSpeaker}
                    onChange={(e) => setLabSpeaker(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm"
                  >
                    {SPEAKERS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    Pace ({labPace.toFixed(2)}x)
                  </label>
                  <input
                    type="range"
                    min={0.75}
                    max={1.35}
                    step={0.05}
                    value={labPace}
                    onChange={(e) => setLabPace(parseFloat(e.target.value))}
                    className="w-full accent-amber-500 mt-2"
                  />
                </div>
              </div>

              <button
                onClick={handleLabTest}
                disabled={isLabLoading || !labText.trim()}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm flex items-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isLabLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Synthesizing...
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" />
                    Synthesize &amp; Play
                  </>
                )}
              </button>

              {labAudio && (
                <div className="pt-2">
                  <audio
                    controls
                    src={`data:audio/wav;base64,${labAudio}`}
                    className="w-full"
                  />
                </div>
              )}
            </section>

            <section className="lg:col-span-5 bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-semibold">
                Beta Tester Feedback Notes (+10 Leaderboard Pts)
              </h3>
              <p className="text-xs text-slate-400">
                Jot down voice naturalness, code-mixing accuracy, or pronunciation
                observations while testing, then submit to Sarvam&apos;s feedback
                form.
              </p>
              <textarea
                rows={7}
                value={betaNotes}
                onChange={(e) => setBetaNotes(e.target.value)}
                placeholder="- Hinglish pronunciation on 'UPI' was crisp...&#10;- Pace at 1.1x feels most natural for conversational dialogue..."
                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-slate-100"
              />
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
