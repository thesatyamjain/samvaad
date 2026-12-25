import { NextRequest, NextResponse } from "next/server";
import { generatePodcastScript } from "@/lib/sarvam";
import { LANGUAGES } from "@/lib/presets";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const topic = String(body.topic || "").trim();
    const languageCode = String(body.languageCode || "hi-IN");
    const tone = String(body.tone || "engaging");
    const hostAName = String(body.hostAName || "Shubh");
    const hostBName = String(body.hostBName || "Ritu");
    const turns = Math.min(Math.max(Number(body.turns || 6), 2), 10);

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
    });

    return NextResponse.json({
      dialogue,
      productsUsed: ["sarvam-105b"],
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to generate script.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
