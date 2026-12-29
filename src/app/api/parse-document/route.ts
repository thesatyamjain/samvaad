import { NextRequest, NextResponse } from "next/server";
import { parseDocumentWithVision } from "@/lib/sarvam";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const limited = await enforceRateLimit(req, "parse-document", 10);
  if (limited) return limited;
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const languageCode = String(formData.get("languageCode") || "en-IN");

    if (!(file instanceof Blob)) {
      return NextResponse.json(
        { error: "Please upload a PDF, image, or text file." },
        { status: 400 }
      );
    }

    const filename = file instanceof File ? file.name : "document.pdf";
    const lower = filename.toLowerCase();

    // Fast path for plain text / markdown files
    if (lower.endsWith(".txt") || lower.endsWith(".md")) {
      const text = (await file.text()).trim().slice(0, 4000);
      return NextResponse.json({
        text,
        productsUsed: ["local-text"],
      });
    }

    const result = await parseDocumentWithVision({
      file,
      filename,
      languageCode,
    });

    return NextResponse.json({
      ...result,
      productsUsed: ["sarvam-vision-v1"],
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to parse document.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
