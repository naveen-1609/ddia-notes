import fs from "fs";
import path from "path";

/**
 * Quiz progress lives in content/progress.json in the GitHub repo.
 * With GITHUB_TOKEN set, it is read and written live through the GitHub API, so scores update
 * without a rebuild. Without it, the bundled file is read and new attempts can't be saved.
 */

export type Result = "correct" | "partial" | "missed";

export type Attempt = {
  questionId: string;
  date: string;
  source: "chat" | "site";
  result: Result;
  answer: string;
  feedback: string;
};

export type ProgressData = { attempts: Attempt[] };

export type Question = {
  id: string;
  topic: string;
  prompt: string;
  keyPoints: string[];
  modelAnswer: string;
};

export type QuizSet = { id: string; pages: string; created: string; questions: Question[] };
export type ChapterQuiz = { chapter: number; sets: QuizSet[] };

const FILE_PATH = "content/progress.json";
const QUIZ_DIR = path.join(process.cwd(), "content", "quizzes");

function github() {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO;
  if (!token || token.startsWith("your-") || !repo) return null;
  return { token, repo, branch: process.env.GITHUB_BRANCH || "main" };
}

export function canSave(): boolean {
  return github() !== null;
}

async function readRemote(): Promise<{ data: ProgressData; sha: string } | null> {
  const gh = github();
  if (!gh) return null;
  const res = await fetch(`https://api.github.com/repos/${gh.repo}/contents/${FILE_PATH}?ref=${gh.branch}`, {
    headers: { Authorization: `Bearer ${gh.token}`, Accept: "application/vnd.github+json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`GitHub read failed (${res.status})`);
  const json = await res.json();
  const text = Buffer.from(json.content, "base64").toString("utf8");
  return { data: JSON.parse(text), sha: json.sha };
}

function readLocal(): ProgressData {
  return JSON.parse(fs.readFileSync(path.join(process.cwd(), FILE_PATH), "utf8"));
}

export async function getProgress(): Promise<ProgressData> {
  try {
    const remote = await readRemote();
    if (remote) return remote.data;
  } catch (e) {
    console.error(e);
  }
  return readLocal();
}

export async function appendAttempt(attempt: Attempt): Promise<void> {
  const gh = github();
  if (!gh) throw new Error("Saving is off: set GITHUB_TOKEN and GITHUB_REPO.");
  for (let tryNo = 0; tryNo < 2; tryNo++) {
    const current = await readRemote();
    if (!current) throw new Error("Could not read progress from GitHub.");
    const next: ProgressData = { attempts: [...current.data.attempts, attempt] };
    const res = await fetch(`https://api.github.com/repos/${gh.repo}/contents/${FILE_PATH}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${gh.token}`, Accept: "application/vnd.github+json" },
      body: JSON.stringify({
        message: `quiz: ${attempt.questionId} ${attempt.result}`,
        content: Buffer.from(JSON.stringify(next, null, 2) + "\n").toString("base64"),
        sha: current.sha,
        branch: gh.branch,
      }),
    });
    if (res.ok) return;
    if (res.status !== 409) throw new Error(`GitHub save failed (${res.status})`);
  }
  throw new Error("GitHub save conflicted twice; try again.");
}

export function listQuizzes(): ChapterQuiz[] {
  return fs
    .readdirSync(QUIZ_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => JSON.parse(fs.readFileSync(path.join(QUIZ_DIR, f), "utf8")));
}

export function findQuestion(id: string): { question: Question; chapter: number } | null {
  for (const q of listQuizzes()) {
    for (const s of q.sets) {
      const question = s.questions.find((x) => x.id === id);
      if (question) return { question, chapter: q.chapter };
    }
  }
  return null;
}

/** Latest attempt per question; a question is a weak spot if its latest result isn't correct. */
export function summarize(progress: ProgressData) {
  const latest = new Map<string, Attempt>();
  for (const a of progress.attempts) latest.set(a.questionId, a);
  const questions = listQuizzes().flatMap((q) =>
    q.sets.flatMap((s) => s.questions.map((question) => ({ question, chapter: q.chapter, set: s })))
  );
  const counts = { correct: 0, partial: 0, missed: 0, unanswered: 0 };
  const weak: { question: Question; chapter: number; last: Attempt }[] = [];
  for (const { question, chapter } of questions) {
    const last = latest.get(question.id);
    if (!last) counts.unanswered++;
    else {
      counts[last.result]++;
      if (last.result !== "correct") weak.push({ question, chapter, last });
    }
  }
  return { latest, counts, weak, total: questions.length };
}
