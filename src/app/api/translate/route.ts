import { NextRequest, NextResponse } from "next/server";
import { translateText } from "@/lib/sarvam";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const limited = await enforceRateLimit(req, "translate", 30);
  if (limited) return limited;
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const texts: string[] = (Array.isArray(body.texts)
      ? body.texts.slice(0, 12).map((t: unknown) => String(t ?? "").slice(0, 600))
      : [String(body.text ?? "").slice(0, 600)]);
    const sourceLanguageCode = String(body.sourceLanguageCode || "auto");
    const targetLanguageCode = String(body.targetLanguageCode || "hi-IN");

    const translated = await Promise.all(
      texts.map((input) =>
        translateText({
          input,
          sourceLanguageCode,
          targetLanguageCode,
        })
      )
    );

    return NextResponse.json({
      translated,
      productsUsed: ["sarvam-translate:v1"],
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to translate text.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
