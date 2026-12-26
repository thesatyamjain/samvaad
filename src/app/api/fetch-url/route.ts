import { NextRequest, NextResponse } from "next/server";

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, code) => {
      const n = Number(code);
      return Number.isFinite(n) ? String.fromCharCode(n) : "";
    });
}

function extractReadableText(html: string): { title: string; text: string } {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch
    ? decodeEntities(titleMatch[1].replace(/\s+/g, " ").trim())
    : "";

  // Prefer <article> or <main> body if present
  const articleMatch =
    html.match(/<article[^>]*>([\s\S]*?)<\/article>/i) ||
    html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const rawBody = articleMatch ? articleMatch[1] : html;

  const cleaned = rawBody
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
    .replace(/<footer[\s\S]*?<\/footer>/gi, " ")
    .replace(/<\/(p|h1|h2|h3|h4|li|br|div)>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  const text = decodeEntities(cleaned)
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => line.length > 20)
    .join("\n")
    .slice(0, 3800)
    .trim();

  return { title, text };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { url?: string };
    const rawUrl = String(body.url || "").trim();

    if (!rawUrl) {
      return NextResponse.json(
        { error: "Please paste a valid article link." },
        { status: 400 }
      );
    }

    let parsed: URL;
    try {
      parsed = new URL(rawUrl.startsWith("http") ? rawUrl : `https://${rawUrl}`);
    } catch {
      return NextResponse.json(
        { error: "That doesn't look like a valid URL." },
        { status: 400 }
      );
    }

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return NextResponse.json(
        { error: "Only http:// and https:// links are supported." },
        { status: 400 }
      );
    }

    const res = await fetch(parsed.toString(), {
      headers: {
        "User-Agent": "SamvaadBot/1.0 (+https://samvaad.satyamjain.workers.dev)",
        Accept: "text/html,application/xhtml+xml,text/plain;q=0.9",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(15_000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Could not read that page (HTTP ${res.status}). Try pasting the text directly.` },
        { status: 400 }
      );
    }

    const contentType = res.headers.get("content-type") || "";
    const raw = await res.text();
    const { title, text } = contentType.includes("text/plain")
      ? { title: "", text: raw.trim().slice(0, 3800) }
      : extractReadableText(raw);

    if (!text) {
      return NextResponse.json(
        { error: "Could not extract article text (the site may require JavaScript or login)." },
        { status: 422 }
      );
    }

    const combined = title ? `${title}\n\n${text}`.slice(0, 4000) : text;
    return NextResponse.json({ title, text: combined });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch article link.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
