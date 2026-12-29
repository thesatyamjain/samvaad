import { NextRequest, NextResponse } from "next/server";
import { synthesizeSpeech } from "@/lib/sarvam";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const limited = await enforceRateLimit(req, "synthesize", 80);
  if (limited) return limited;
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const text = String(body.text || "").trim();
    const languageCode = String(body.languageCode || "hi-IN");
    const speaker = String(body.speaker || "ritu_hi_conversation");
    const pace = Number(body.pace ?? 1.0);
    const pitch = Number(body.pitch ?? 0.0);
    const loudness = Number(body.loudness ?? 1.0);

    if (!text) {
      return NextResponse.json(
        { error: "Text is required for synthesis." },
        { status: 400 }
      );
    }

    const { audioBase64, modelLabel, requestId, warnings } =
      await synthesizeSpeech({
        text,
        languageCode,
        speaker,
        pace,
        pitch,
        loudness,
      });

    return NextResponse.json({
      audioBase64,
      modelUsed: modelLabel,
      requestId,
      warnings,
      productsUsed: [modelLabel],
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to synthesize speech.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
