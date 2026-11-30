import OpenAI from "openai";
import { getChapterSource, listChapters } from "@/lib/content";
import { appendAttempt, canSave, findQuestion, type Attempt, type Result } from "@/lib/progress";

export const runtime = "nodejs";

const MAX_ANSWER = 4000;

function chapterNotes(chapter: number): string {
  const meta = listChapters().find((c) => c.chapter === chapter);
  return meta ? getChapterSource(meta.slug) ?? "" : "";
}

export async function POST(req: Request) {
  const password = process.env.CHAT_PASSWORD;
  if (!password || password === "change-me") {
    return Response.json({ error: "Grading is disabled: set CHAT_PASSWORD." }, { status: 503 });
  }
  if (req.headers.get("x-chat-password") !== password) {
    return Response.json({ error: "Wrong password." }, { status: 401 });
  }
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey.startsWith("your-")) {
    return Response.json({ error: "OPENAI_API_KEY is still the placeholder." }, { status: 503 });
  }

  let body: { questionId?: unknown; answer?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const answer = typeof body.answer === "string" ? body.answer.trim().slice(0, MAX_ANSWER) : "";
  const found = typeof body.questionId === "string" ? findQuestion(body.questionId) : null;
  if (!found) return Response.json({ error: "Unknown question." }, { status: 400 });
  if (!answer) return Response.json({ error: "Write an answer first." }, { status: 400 });

  const { question, chapter } = found;
  const system = `You grade a learner's answer to a study question about "Designing Data-Intensive Applications".
Grade only against the key points and the learner's notes provided. Be fair but strict:
- "correct": all key points covered in substance (wording can differ).
- "partial": the core idea is right but one or more key points are missing or fuzzy.
- "missed": the core idea is wrong or absent.
Return JSON: {"result": "correct"|"partial"|"missed", "feedback": string, "missing": string[]}.
"feedback": at most 70 words, direct, second person, explain the gap briefly. "missing": short phrases for key points not covered (empty if correct).
Do not invent claims about the book beyond the notes.`;

  const user = `QUESTION: ${question.prompt}

KEY POINTS:
${question.keyPoints.map((k) => `- ${k}`).join("\n")}

MODEL ANSWER: ${question.modelAnswer}

LEARNER'S NOTES (context):
${chapterNotes(chapter).slice(0, 20000)}

LEARNER'S ANSWER:
${answer}`;

  let graded: { result: Result; feedback: string; missing: string[] };
  try {
    const client = new OpenAI({ apiKey });
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    });
    const parsed = JSON.parse(completion.choices[0]?.message?.content || "{}");
    const result: Result = ["correct", "partial", "missed"].includes(parsed.result) ? parsed.result : "missed";
    graded = {
      result,
      feedback: String(parsed.feedback || "").slice(0, 800),
      missing: Array.isArray(parsed.missing) ? parsed.missing.map(String).slice(0, 8) : [],
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return Response.json({ error: `Grading failed: ${message}` }, { status: 502 });
  }

  const attempt: Attempt = {
    questionId: question.id,
    date: new Date().toISOString().slice(0, 10),
    source: "site",
    result: graded.result,
    answer,
    feedback: graded.feedback,
  };

  let saved = false;
  let saveError: string | undefined;
  if (canSave()) {
    try {
      await appendAttempt(attempt);
      saved = true;
    } catch (e) {
      saveError = e instanceof Error ? e.message : "Save failed";
    }
  } else {
    saveError = "Not saved: GITHUB_TOKEN isn't set.";
  }

  return Response.json({ attempt, missing: graded.missing, modelAnswer: question.modelAnswer, saved, saveError });
}
