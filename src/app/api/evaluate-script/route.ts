import { NextRequest, NextResponse } from "next/server";
import { evaluateScriptWithPrism } from "@/lib/sarvam";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      dialogue?: Array<{ speakerName?: string; text?: string }>;
    };
    const dialogue = Array.isArray(body.dialogue) ? body.dialogue : [];
    const scriptText = dialogue
      .map(
        (t: { speakerName?: string; text?: string }) =>
          `${t.speakerName || "Host"}: ${t.text || ""}`
      )
      .join("\n")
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
