const SARVAM_BASE_URL = "https://api.sarvam.ai";

const V3_FALLBACK_SPEAKERS = new Set([
  "shubh",
  "ritu",
  "amit",
  "kavya",
  "sumit",
  "priya",
  "pooja",
  "neha",
]);

function getApiKey(): string {
  const key = process.env.SARVAM_API_KEY;
  if (!key) {
    throw new Error("SARVAM_API_KEY is not configured on the server.");
  }
  return key;
}

function isLatestTtsModel(model: string): boolean {
  return model.includes("v4") || model.includes("pro");
}

function resolveV3Speaker(speaker: string): string {
  if (V3_FALLBACK_SPEAKERS.has(speaker)) return speaker;
  const prefix = speaker.split("_")[0];
  if (V3_FALLBACK_SPEAKERS.has(prefix)) return prefix;
  return "ritu";
}

export interface DialogueTurn {
  speaker: "A" | "B";
  speakerName: string;
  text: string;
  emotion: string;
}

export interface GenerateScriptParams {
  topic: string;
  languageCode: string;
  languageLabel: string;
  tone: string;
  hostAName: string;
  hostBName: string;
  turns?: number;
  expressiveTags?: boolean;
  model?: string;
}

/**
 * Product 1 & 5: Sarvam 105B (/v1/chat/completions) & Token Factory (/v2/chat/completions)
 * Generates a natural, expressive 2-host audio script.
 */
export async function generatePodcastScript({
  topic,
  languageCode,
  languageLabel,
  tone,
  hostAName,
  hostBName,
  turns = 6,
  expressiveTags = true,
  model = "sarvam-105b",
}: GenerateScriptParams): Promise<DialogueTurn[]> {
  const apiKey = getApiKey();
  const isSarvamFlagship = model.startsWith("sarvam-");
  const endpoint = isSarvamFlagship
    ? `${SARVAM_BASE_URL}/v1/chat/completions`
    : `${SARVAM_BASE_URL}/v2/chat/completions`;

  const tagInstructions = expressiveTags
    ? `When natural, optionally start a turn with ONE emotion tag (<happy>, <sad>, <angry>, <fear>, <confused>, <whisper>, <shout>) or include ONE sound tag ([LAUGH], [SIGH]) where a pause fits. Never close sound tags. Do not use any other tags or markdown.`
    : `Do not include any XML, HTML, or bracket tags.`;

  const systemPrompt = `You are a creative Indian podcast scriptwriter.
Write a crisp, natural ${turns}-turn two-host audio dialogue between ${hostAName} (Host A) and ${hostBName} (Host B).
Tone: ${tone}.
Language: Write natural conversational dialogue appropriate for ${languageLabel} (${languageCode}). Write Indian words/names in native script. Keep each turn under 350 characters so it sounds punchy when spoken aloud.
${tagInstructions}
Return ONLY valid JSON as an array of objects with keys: "speaker" ("A" or "B"), "speakerName" (string), "text" (string), "emotion" (one of: "curious", "excited", "thoughtful", "warm", "surprised").`;

  const payload: Record<string, unknown> = {
    model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Topic:\n${topic}` },
    ],
    temperature: 0.7,
    max_tokens: isSarvamFlagship ? 8192 : 4096,
  };
  if (isSarvamFlagship) {
    payload.reasoning_effort = "low";
  }

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`${model} error (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string }; finish_reason?: string }>;
  };
  const rawContent: string = data?.choices?.[0]?.message?.content ?? "";

  // Extract JSON array cleanly even if wrapped in markdown fences
  const match = rawContent.match(/\[[\s\S]*\]/);
  if (!match) {
    const finish = data?.choices?.[0]?.finish_reason ?? "unknown";
    throw new Error(
      `${model} did not return a valid dialogue JSON array (finish_reason=${finish}, len=${rawContent.length}).`
    );
  }

  const parsed = JSON.parse(match[0]) as DialogueTurn[];
  return parsed.slice(0, turns).map((turn, idx) => ({
    speaker: turn.speaker === "B" ? "B" : "A",
    speakerName:
      turn.speakerName || (turn.speaker === "B" ? hostBName : hostAName),
    text: String(turn.text || "").trim(),
    emotion: String(turn.emotion || (idx % 2 === 0 ? "warm" : "curious")),
  }));
}

/**
 * Product 2: Sarvam Translate (/translate)
 * Translates text into any supported Indian language.
 */
export async function translateText(params: {
  input: string;
  sourceLanguageCode?: string;
  targetLanguageCode: string;
}): Promise<string> {
  const apiKey = getApiKey();
  const { input, sourceLanguageCode = "auto", targetLanguageCode } = params;

  if (!input.trim() || sourceLanguageCode === targetLanguageCode) {
    return input;
  }

  const res = await fetch(`${SARVAM_BASE_URL}/translate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      input,
      source_language_code: sourceLanguageCode,
      target_language_code: targetLanguageCode,
      model: "sarvam-translate:v1",
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Sarvam Translate error (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as { translated_text?: string };
  return data.translated_text ?? input;
}

/**
 * Product 3: Bulbul TTS (/text-to-speech)
 * Reads SARVAM_TTS_MODEL from env; defaults to bulbul:v3.
 * Never exposes internal unreleased model identifiers in client responses.
 */
export async function synthesizeSpeech(params: {
  text: string;
  languageCode: string;
  speaker: string;
  pace?: number;
  pitch?: number;
  loudness?: number;
}): Promise<{
  audioBase64: string;
  modelLabel: string;
  requestId?: string;
  warnings?: string[] | null;
}> {
  const apiKey = getApiKey();
  const modelId = process.env.SARVAM_TTS_MODEL || "bulbul:v3";
  const useLatestSchema = isLatestTtsModel(modelId);
  const modelLabel = useLatestSchema
    ? "Sarvam's latest TTS model"
    : "bulbul:v3";

  const payload = useLatestSchema
    ? {
        text: params.text.slice(0, 500),
        language_code: params.languageCode,
        speaker: params.speaker,
        model: modelId,
        pace: Math.min(Math.max(params.pace ?? 1.0, 0.5), 2.0),
        pitch: Math.min(Math.max(params.pitch ?? 0.0, -0.5), 0.5),
        loudness: Math.min(Math.max(params.loudness ?? 1.0, 0.1), 2.5),
      }
    : {
        inputs: [params.text.replace(/<[^>]+>|\[[A-Z]+\]/g, "").trim() || params.text],
        target_language_code: params.languageCode,
        speaker: resolveV3Speaker(params.speaker),
        model: "bulbul:v3",
        pace: params.pace ?? 1.0,
      };

  const res = await fetch(`${SARVAM_BASE_URL}/text-to-speech`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(90_000),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Bulbul TTS error (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as {
    audios?: string[];
    request_id?: string;
    warnings?: string[] | null;
  };
  const audioBase64: string | undefined = data?.audios?.[0];
  if (!audioBase64) {
    throw new Error("Bulbul TTS returned no audio data.");
  }

  return {
    audioBase64,
    modelLabel,
    requestId: data?.request_id,
    warnings: data?.warnings ?? null,
  };
}

/**
 * Product 4: Saaras STT (/speech-to-text, saaras:v3)
 * Transcribes spoken audio into text across Indian languages.
 */
export async function transcribeAudio(params: {
  audioBlob: Blob;
  filename?: string;
  languageCode?: string;
}): Promise<{ transcript: string; languageCode: string; requestId?: string }> {
  const apiKey = getApiKey();
  const formData = new FormData();
  formData.append("model", "saaras:v3");
  if (params.languageCode) {
    formData.append("language_code", params.languageCode);
  }
  formData.append(
    "file",
    params.audioBlob,
    params.filename || "recording.webm"
  );

  const res = await fetch(`${SARVAM_BASE_URL}/speech-to-text`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    body: formData,
    signal: AbortSignal.timeout(30_000),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Saaras STT error (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as {
    transcript?: string;
    language_code?: string;
    request_id?: string;
  };
  return {
    transcript: String(data?.transcript ?? "").trim(),
    languageCode: String(data?.language_code ?? params.languageCode ?? "hi-IN"),
    requestId: data?.request_id,
  };
}

export interface PrismEvaluation {
  naturalness: number;
  qualityScore: number;
  qualityLabel: string;
  vibe: string;
  vibeConfidence: number;
}

/**
 * Product 6: Sarvam Prism (/v2/systemone, model: sarvam-prism)
 * Calibrated Decisions API to score dialogue naturalness, engagement, and vibe.
 */
export async function evaluateScriptWithPrism(
  scriptText: string
): Promise<PrismEvaluation> {
  const apiKey = getApiKey();

  const res = await fetch(`${SARVAM_BASE_URL}/v2/systemone`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "sarvam-prism",
      state: scriptText,
      questions: {
        natural: {
          type: "noul",
          instructions:
            "Does this two-host dialogue sound natural, conversational, and engaging for Indian listeners?",
        },
        quality: {
          type: "score",
          instructions: "Rate the podcast script engagement level.",
          criteria: ["poor", "fair", "good", "great", "broadcast_ready"],
        },
        vibe: {
          type: "choice",
          instructions: "Primary episode vibe?",
          criteria: {
            educational: "Teaches a concept clearly",
            debate: "Two sides debating ideas",
            storytelling: "Narrative or emotional story",
            casual: "Friendly conversational chat",
          },
        },
      },
    }),
    signal: AbortSignal.timeout(20_000),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Sarvam Prism error (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as {
    answers?: {
      natural?: { noul?: number };
      quality?: { score?: number; legend?: Record<string, string> };
      vibe?: { choice?: string; confidence?: number };
    };
  };
  const answers = data?.answers ?? {};
  const naturalness = Number(answers?.natural?.noul ?? 0.5);
  const rawScore = Number(answers?.quality?.score ?? 2);
  const legend = answers?.quality?.legend ?? {};
  const roundedIdx = String(Math.min(Math.max(Math.round(rawScore), 0), 4));
  const qualityLabel = String(legend[roundedIdx] ?? "good").replace(/_/g, " ");
  const vibe = String(answers?.vibe?.choice ?? "casual");
  const vibeConfidence = Number(answers?.vibe?.confidence ?? 0.5);

  return {
    naturalness,
    qualityScore: rawScore,
    qualityLabel,
    vibe,
    vibeConfidence,
  };
}
