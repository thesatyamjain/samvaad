import { NextRequest, NextResponse } from "next/server";
import { synthesizeSpeech } from "@/lib/sarvam";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const text = String(body.text || "").trim();
    const languageCode = String(body.languageCode || "hi-IN");
    const speaker = String(body.speaker || "shubh");
    const pace = Number(body.pace ?? 1.0);

    if (!text) {
      return NextResponse.json(
        { error: "Text is required for synthesis." },
        { status: 400 }
      );
    }

    const { audioBase64, modelUsed } = await synthesizeSpeech({
      text,
      languageCode,
      speaker,
      pace,
    });

    return NextResponse.json({
      audioBase64,
      modelUsed,
      productsUsed: [modelUsed],
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to synthesize speech.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
