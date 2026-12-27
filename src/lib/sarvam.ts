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
  let rawContent: string = data?.choices?.[0]?.message?.content ?? "";
  let match = rawContent.match(/\[[\s\S]*\]/);

  // Auto-fallback once if reasoning tokens exhausted max_tokens
  if (!match) {
    const fallbackRes = await fetch(`${SARVAM_BASE_URL}/v2/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gemma4",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Topic:\n${topic}` },
        ],
        temperature: 0.7,
        max_tokens: 4096,
      }),
    });
    if (fallbackRes.ok) {
      const fbData = (await fallbackRes.json()) as {
        choices?: Array<{ message?: { content?: string }; finish_reason?: string }>;
      };
      rawContent = fbData?.choices?.[0]?.message?.content ?? "";
      match = rawContent.match(/\[[\s\S]*\]/);
    }
  }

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

/**
 * Product 7: Document AI (/doc-ai/v1/job/parse, model: sarvam-vision-v1)
 * Parses PDFs or images into clean text for podcast/dialogue generation.
 */
export async function parseDocumentWithVision(params: {
  file: Blob;
  filename: string;
  languageCode?: string;
}): Promise<{ text: string; jobId: string }> {
  const apiKey = getApiKey();
  const form = new FormData();
  form.append("file", params.file, params.filename);
  form.append("language", params.languageCode || "en-IN");
  form.append("model", "sarvam-vision-v1");

  const startRes = await fetch(`${SARVAM_BASE_URL}/doc-ai/v1/job/parse`, {
    method: "POST",
    headers: {
      "api-subscription-key": apiKey,
    },
    body: form,
    signal: AbortSignal.timeout(30_000),
  });

  if (!startRes.ok) {
    const errText = await startRes.text();
    throw new Error(`Document AI start error (${startRes.status}): ${errText}`);
  }

  const startData = (await startRes.json()) as { job_id?: string };
  const jobId = startData.job_id;
  if (!jobId) {
    throw new Error("Document AI did not return a job_id.");
  }

  // Poll job status up to ~24s
  for (let i = 0; i < 16; i++) {
    await new Promise((r) => setTimeout(r, 1500));
    const statusRes = await fetch(
      `${SARVAM_BASE_URL}/doc-ai/v1/job/${jobId}/status`,
      {
        headers: { "api-subscription-key": apiKey },
      }
    );
    if (!statusRes.ok) continue;
    const statusData = (await statusRes.json()) as { status?: string };
    if (
      statusData.status === "completed" ||
      statusData.status === "partially_completed"
    ) {
      break;
    }
    if (statusData.status === "failed" || statusData.status === "rejected") {
      throw new Error(`Document AI job ${statusData.status}.`);
    }
  }

  const resultsRes = await fetch(
    `${SARVAM_BASE_URL}/doc-ai/v1/job/${jobId}/results`,
    {
      headers: { "api-subscription-key": apiKey },
    }
  );
  if (!resultsRes.ok) {
    const errText = await resultsRes.text();
    throw new Error(`Document AI results error (${resultsRes.status}): ${errText}`);
  }

  const resultsData = (await resultsRes.json()) as {
    documents?: Array<{
      pages?: Array<{ blocks?: Array<{ text?: string }> }>;
      text?: string;
    }>;
  };

  const blocks: string[] = [];
  for (const doc of resultsData.documents ?? []) {
    if (doc.text) blocks.push(doc.text);
    for (const page of doc.pages ?? []) {
      for (const block of page.blocks ?? []) {
        if (block.text) blocks.push(block.text);
      }
    }
  }

  const text = blocks.join("\n").trim();
  if (!text) {
    throw new Error("No readable text extracted from the document.");
  }

  return { text: text.slice(0, 4000), jobId };
}

/**
 * Product 8: Content Studio — Instant Voice Cloning (/voices/clone)
 * Clones a short reference clip (<=15s) and synthesizes speech in any supported Indian language.
 */
export async function cloneVoiceSpeech(params: {
  refAudio: Blob;
  filename?: string;
  text: string;
  languageCode?: string;
  removeBackgroundNoise?: boolean;
}): Promise<{
  audioBase64: string;
  requestId?: string;
}> {
  const apiKey = getApiKey();
  const form = new FormData();
  form.append("ref_audio", params.refAudio, params.filename || "reference.wav");
  form.append("text", params.text.slice(0, 1000));
  if (params.languageCode) {
    form.append("language_code", params.languageCode);
  }
  form.append(
    "remove_background_noise",
    params.removeBackgroundNoise === false ? "false" : "true"
  );
  form.append("output_audio_codec", "wav");

  const res = await fetch(`${SARVAM_BASE_URL}/voices/clone`, {
    method: "POST",
    headers: {
      "api-subscription-key": apiKey,
    },
    body: form,
    signal: AbortSignal.timeout(90_000),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Voice Cloning error (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as {
    audio?: string;
    audio_b64?: string;
    request_id?: string;
  };
  const audioBase64 = data.audio ?? data.audio_b64;
  if (!audioBase64) {
    throw new Error("Instant Voice Cloning returned no audio data.");
  }

  return {
    audioBase64,
    requestId: data.request_id,
  };
}

/**
 * Product 10: Sarvam Dictate (/v2/dictate, model: dictate-v1)
 * Turns spoken voice notes into clean, punctuated text without fillers or false starts.
 */
export async function dictateAudio(params: {
  audioBlob: Blob;
  filename?: string;
  languageCode?: string;
}): Promise<{ text: string; transcript: string }> {
  const apiKey = getApiKey();
  const form = new FormData();
  form.append("file", params.audioBlob, params.filename || "dictation.webm");
  form.append("model", "dictate-v1");
  if (params.languageCode) {
    form.append("language_code", params.languageCode);
  }

  const res = await fetch(`${SARVAM_BASE_URL}/v2/dictate`, {
    method: "POST",
    headers: {
      "api-subscription-key": apiKey,
    },
    body: form,
    signal: AbortSignal.timeout(30_000),
  });

  if (!res.ok) {
    // Graceful fallback to Saaras STT if container format isn't supported by /v2/dictate
    const fallback = await transcribeAudio({
      audioBlob: params.audioBlob,
      filename: params.filename,
      languageCode: params.languageCode,
    });
    return {
      text: fallback.transcript,
      transcript: fallback.transcript,
    };
  }

  const data = (await res.json()) as { text?: string; transcript?: string };
  const finished = String(data?.text ?? data?.transcript ?? "").trim();
  return {
    text: finished,
    transcript: String(data?.transcript ?? finished).trim(),
  };
}

/**
 * Interactive "Ask the Hosts" Q&A (Sarvam 105B with Gemma 4 fallback)
 * Generates a 2-turn in-character reply to a listener's mid-episode question.
 */
export async function answerHostQuestion(params: {
  question: string;
  topic: string;
  recentTurns: DialogueTurn[];
  languageCode: string;
  languageLabel: string;
  hostAName: string;
  hostBName: string;
}): Promise<DialogueTurn[]> {
  const apiKey = getApiKey();
  const contextSnippet = params.recentTurns
    .slice(-4)
    .map((t) => `${t.speakerName}: ${t.text}`)
    .join("\n");

  const systemPrompt = `You are writing a live, interactive 2-turn reply for an Indian podcast episode.
Hosts: ${params.hostAName} (Host A) and ${params.hostBName} (Host B).
Language: ${params.languageLabel} (${params.languageCode}). Write Indian words in native script, natural conversational tone.
A listener just raised their hand and asked a question mid-episode.
Turn 1 (Host A): Warmly acknowledge the listener's question and answer it clearly in context (<happy> or <warm> if natural).
Turn 2 (Host B): Add one sharp insight or example and bridge smoothly back to the show.
Keep each turn under 280 characters. Return ONLY a valid JSON array of 2 objects with keys: "speaker" ("A" or "B"), "speakerName" (string), "text" (string), "emotion" (string).`;

  const userPrompt = `Episode Topic: ${params.topic.slice(0, 500)}\nRecent lines:\n${contextSnippet}\n\nListener Question: ${params.question}`;

  const callModel = async (endpoint: string, model: string, flagship: boolean) => {
    const payload: Record<string, unknown> = {
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: flagship ? 4096 : 2048,
    };
    if (flagship) payload.reasoning_effort = "low";

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return "";
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return data?.choices?.[0]?.message?.content ?? "";
  };

  let raw = await callModel(`${SARVAM_BASE_URL}/v1/chat/completions`, "sarvam-105b", true);
  let match = raw.match(/\[[\s\S]*\]/);
  if (!match) {
    raw = await callModel(`${SARVAM_BASE_URL}/v2/chat/completions`, "gemma4", false);
    match = raw.match(/\[[\s\S]*\]/);
  }
  if (!match) {
    throw new Error("Could not generate host reply for that question.");
  }

  const parsed = JSON.parse(match[0]) as DialogueTurn[];
  return parsed.slice(0, 2).map((turn, idx) => ({
    speaker: turn.speaker === "B" ? "B" : "A",
    speakerName:
      turn.speakerName || (turn.speaker === "B" ? params.hostBName : params.hostAName),
    text: String(turn.text || "").trim(),
    emotion: String(turn.emotion || (idx === 0 ? "warm" : "curious")),
  }));
}


