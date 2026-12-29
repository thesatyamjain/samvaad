import { NextRequest, NextResponse } from "next/server";
import { cloneVoiceSpeech } from "@/lib/sarvam";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const limited = await enforceRateLimit(req, "clone-voice", 10);
  if (limited) return limited;
  try {
    const formData = await req.formData();
    const file = formData.get("refAudio");
    const text = String(formData.get("text") || "").trim();
    const languageCode = String(formData.get("languageCode") || "").trim();
    const removeBackgroundNoise =
      String(formData.get("removeBackgroundNoise") ?? "true") !== "false";

    if (!(file instanceof Blob) || file.size === 0) {
      return NextResponse.json(
        { error: "A reference audio clip (3–15 seconds) is required." },
        { status: 400 }
      );
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Reference audio must be under 10 MB." },
        { status: 400 }
      );
    }

    if (!text) {
      return NextResponse.json(
        { error: "Please enter text to speak in the cloned voice." },
        { status: 400 }
      );
    }

    const result = await cloneVoiceSpeech({
      refAudio: file,
      filename: file instanceof File ? file.name : "reference.wav",
      text,
      languageCode: languageCode || undefined,
      removeBackgroundNoise,
    });

    return NextResponse.json({
      ...result,
      productsUsed: ["voice-cloning"],
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to clone voice.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
