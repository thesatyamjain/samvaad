import { NextRequest, NextResponse } from "next/server";
import { transcribeAudio } from "@/lib/sarvam";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const limited = await enforceRateLimit(req, "transcribe", 25);
  if (limited) return limited;
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const languageCode = String(formData.get("languageCode") || "hi-IN");

    if (!(file instanceof Blob)) {
      return NextResponse.json(
        { error: "Audio file is required for transcription." },
        { status: 400 }
      );
    }

    const result = await transcribeAudio({
      audioBlob: file,
      filename: file instanceof File ? file.name : "recording.webm",
      languageCode,
    });

    return NextResponse.json({
      ...result,
      productsUsed: ["saaras:v3"],
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to transcribe audio.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
