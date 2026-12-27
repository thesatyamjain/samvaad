import { NextRequest, NextResponse } from "next/server";
import { dictateAudio } from "@/lib/sarvam";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const languageCode = String(formData.get("languageCode") || "hi-IN");

    if (!(file instanceof Blob) || file.size === 0) {
      return NextResponse.json(
        { error: "Audio clip is required for dictation." },
        { status: 400 }
      );
    }

    const result = await dictateAudio({
      audioBlob: file,
      filename: file instanceof File ? file.name : "dictation.webm",
      languageCode,
    });

    return NextResponse.json({
      ...result,
      productsUsed: ["dictate-v1"],
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to dictate audio.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
