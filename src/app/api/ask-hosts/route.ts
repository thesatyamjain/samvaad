import { NextRequest, NextResponse } from "next/server";
import { answerHostQuestion, type DialogueTurn } from "@/lib/sarvam";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const limited = await enforceRateLimit(req, "ask-hosts", 20);
  if (limited) return limited;
  try {
    const body = (await req.json()) as {
      question?: string;
      topic?: string;
      recentTurns?: DialogueTurn[];
      languageCode?: string;
      languageLabel?: string;
      hostAName?: string;
      hostBName?: string;
    };

    const question = String(body.question || "").trim();
    if (!question) {
      return NextResponse.json(
        { error: "Please ask a question for the hosts." },
        { status: 400 }
      );
    }

    const turns = await answerHostQuestion({
      question,
      topic: String(body.topic || "General conversation"),
      recentTurns: Array.isArray(body.recentTurns) ? body.recentTurns : [],
      languageCode: String(body.languageCode || "hi-IN"),
      languageLabel: String(body.languageLabel || "Hindi"),
      hostAName: String(body.hostAName || "Mohit"),
      hostBName: String(body.hostBName || "Ritu"),
    });

    return NextResponse.json({
      turns,
      productsUsed: ["sarvam-105b"],
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to answer question.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
