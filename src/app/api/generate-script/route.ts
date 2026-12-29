import { NextRequest, NextResponse } from "next/server";
import { generatePodcastScript } from "@/lib/sarvam";
import { LANGUAGES } from "@/lib/presets";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const limited = await enforceRateLimit(req, "generate-script", 12);
  if (limited) return limited;
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const topic = String(body.topic || "").trim().slice(0, 4000);
    const languageCode = String(body.languageCode || "hi-IN");
    const tone = String(body.tone || "engaging");
    const hostAName = String(body.hostAName || "Mohit").slice(0, 40);
    const hostBName = String(body.hostBName || "Ritu").slice(0, 40);
    const model = String(body.model || "sarvam-105b");
    const turns = Math.min(Math.max(Number(body.turns || 6), 2), 8);

    if (!topic) {
      return NextResponse.json(
        { error: "Please enter a topic or select a preset." },
        { status: 400 }
      );
    }

    const lang = LANGUAGES.find((l) => l.code === languageCode);
    const dialogue = await generatePodcastScript({
      topic,
      languageCode,
      languageLabel: lang?.label ?? languageCode,
      tone,
      hostAName,
      hostBName,
      turns,
      model,
    });

    return NextResponse.json({
      dialogue,
      modelUsed: model,
      productsUsed: [model.startsWith("sarvam-") ? "sarvam-105b" : "token-factory"],
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to generate script.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
