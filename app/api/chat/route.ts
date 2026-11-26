import OpenAI from "openai";
import { getNotebookText } from "@/lib/content";

export const runtime = "nodejs";

type Part = { type: "text"; text: string } | { type: "image_url"; image_url: { url: string } };
type Msg = { role: "user" | "assistant"; content: string | Part[] };

const MAX_MESSAGES = 30;
const MAX_BODY_BYTES = 12 * 1024 * 1024; // allows a couple of images

function systemPrompt() {
  return `You are a data engineering study assistant attached to the user's personal notebook on "Designing Data-Intensive Applications" (2nd edition).

Rules:
- Ground answers in the NOTEBOOK below first. When you go beyond it, say so explicitly ("Beyond your notes: ...").
- Never invent quotes, page numbers, statistics, or claims about what the book says. If the notes don't cover something, say that.
- Be direct and practical. Prefer concrete data-engineering examples (Spark, Databricks, Delta Lake, SQL, Azure) when they help.
- If the user attaches an image or file, analyze it in the context of these notes.
- You can quiz the user, review designs, or explain code when asked.

NOTEBOOK:
${getNotebookText()}`;
}

function valid(messages: unknown): messages is Msg[] {
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) return false;
  return messages.every((m) => {
    if (!m || (m.role !== "user" && m.role !== "assistant")) return false;
    if (typeof m.content === "string") return true;
    return (
      Array.isArray(m.content) &&
      m.content.every(
        (p: Part) =>
          (p.type === "text" && typeof p.text === "string") ||
          (p.type === "image_url" && typeof p.image_url?.url === "string" && p.image_url.url.startsWith("data:image/"))
      )
    );
  });
}

export async function POST(req: Request) {
  const password = process.env.CHAT_PASSWORD;
  if (!password || password === "change-me") {
    return Response.json({ error: "Chat is disabled: set CHAT_PASSWORD in environment variables." }, { status: 503 });
  }
  if (req.headers.get("x-chat-password") !== password) {
    return Response.json({ error: "Wrong password." }, { status: 401 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey.startsWith("your-")) {
    return Response.json({ error: "OPENAI_API_KEY is still the placeholder. Add your key in environment variables." }, { status: 503 });
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) return Response.json({ error: "Request too large." }, { status: 413 });

  let body: { messages?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }
  if (!valid(body.messages)) return Response.json({ error: "Invalid messages." }, { status: 400 });

  try {
    const client = new OpenAI({ apiKey });
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [{ role: "system", content: systemPrompt() }, ...(body.messages as OpenAI.Chat.ChatCompletionMessageParam[])],
    });
    return Response.json({ reply: completion.choices[0]?.message?.content ?? "" });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return Response.json({ error: `OpenAI request failed: ${message}` }, { status: 502 });
  }
}
