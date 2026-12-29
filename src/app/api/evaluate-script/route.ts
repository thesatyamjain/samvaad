import { NextRequest, NextResponse } from "next/server";
import { evaluateScriptWithPrism } from "@/lib/sarvam";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const limited = await enforceRateLimit(req, "evaluate-script", 25);
  if (limited) return limited;
  try {
    const body = (await req.json()) as {
      dialogue?: Array<{ speakerName?: string; text?: string }>;
    };
    const dialogue = Array.isArray(body.dialogue) ? body.dialogue.slice(0, 12) : [];
    const scriptText = dialogue
      .map(
        (t: { speakerName?: string; text?: string }) =>
          `${String(t.speakerName || "Host").slice(0, 40)}: ${String(t.text || "").slice(0, 500)}`
      )
      .join("\n")
      .slice(0, 4000)
      .trim();

    if (!scriptText) {
      return NextResponse.json(
        { error: "Dialogue script is required for evaluation." },
        { status: 400 }
      );
    }

    const evaluation = await evaluateScriptWithPrism(scriptText);
    return NextResponse.json({
      ...evaluation,
      productsUsed: ["sarvam-prism"],
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to evaluate script.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
