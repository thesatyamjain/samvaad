const SARVAM_BASE_URL = "https://api.sarvam.ai";

function getApiKey(): string {
  const key = process.env.SARVAM_API_KEY;
  if (!key) {
    throw new Error("SARVAM_API_KEY is not configured on the server.");
  }
  return key;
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
}

/**
 * Product 1: Sarvam 105B (/v1/chat/completions)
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
}: GenerateScriptParams): Promise<DialogueTurn[]> {
  const apiKey = getApiKey();

  const systemPrompt = `You are a creative Indian podcast scriptwriter.
Write a crisp, natural ${turns}-turn two-host audio dialogue between ${hostAName} (Host A) and ${hostBName} (Host B).
Tone: ${tone}.
Language: Write natural conversational dialogue appropriate for ${languageLabel} (${languageCode}). Keep each turn under 220 characters so it sounds punchy when spoken aloud.
Return ONLY valid JSON as an array of objects with keys: "speaker" ("A" or "B"), "speakerName" (string), "text" (string), "emotion" (one of: "curious", "excited", "thoughtful", "warm", "surprised").`;

  const res = await fetch(`${SARVAM_BASE_URL}/v1/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "sarvam-105b",
      reasoning_effort: "low",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Topic:\n${topic}` },
      ],
      temperature: 0.7,
      max_tokens: 4096,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Sarvam 105B error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const rawContent: string = data?.choices?.[0]?.message?.content ?? "";

  // Extract JSON array cleanly even if wrapped in markdown fences
  const match = rawContent.match(/\[[\s\S]*\]/);
  if (!match) {
    const finish = data?.choices?.[0]?.finish_reason ?? "unknown";
    throw new Error(
      `Sarvam 105B did not return a valid dialogue JSON array (finish_reason=${finish}, len=${rawContent.length}).`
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

  const data = await res.json();
  return data.translated_text ?? input;
}

/**
 * Product 3: Bulbul TTS (/text-to-speech)
 * Defaults to bulbul:v3; override via SARVAM_TTS_MODEL for Bulbul v4 Pro beta.
 */
export async function synthesizeSpeech(params: {
  text: string;
  languageCode: string;
  speaker: string;
  pace?: number;
}): Promise<{ audioBase64: string; modelUsed: string }> {
  const apiKey = getApiKey();
  const modelUsed = process.env.SARVAM_TTS_MODEL || "bulbul:v3";

  const res = await fetch(`${SARVAM_BASE_URL}/text-to-speech`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      inputs: [params.text],
      target_language_code: params.languageCode,
      speaker: params.speaker,
      model: modelUsed,
      pace: params.pace ?? 1.0,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Bulbul TTS error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const audioBase64: string | undefined = data?.audios?.[0];
  if (!audioBase64) {
    throw new Error("Bulbul TTS returned no audio data.");
  }

  return { audioBase64, modelUsed };
}
