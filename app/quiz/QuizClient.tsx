"use client";

import { useEffect, useState } from "react";
import type { Attempt, ChapterQuiz, Question } from "@/lib/progress";

type GradeResponse = { attempt: Attempt; missing: string[]; modelAnswer: string; saved: boolean; saveError?: string };

function QuestionCard({ q, past, password }: { q: Question; past: Attempt[]; password: string }) {
  const [attempts, setAttempts] = useState<Attempt[]>(past);
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [graded, setGraded] = useState<GradeResponse | null>(null);
  const [showPast, setShowPast] = useState(false);
  const last = attempts[attempts.length - 1];
  const status = last ? last.result : "unanswered";

  async function submit() {
    if (busy || !answer.trim()) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/quiz/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-chat-password": password },
        body: JSON.stringify({ questionId: q.id, answer }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
      setGraded(data);
      setAttempts((a) => [...a, data.attempt]);
      setAnswer("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`qcard ${status}`} id={q.id}>
      <div className="qhead">
        <span className={`dot ${status}`} />
        <b>{q.topic}</b>
        <span className="qstatus">{status}{attempts.length > 0 && ` · ${attempts.length} attempt${attempts.length > 1 ? "s" : ""}`}</span>
      </div>
      <p className="qprompt">{q.prompt}</p>

      <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows={4} placeholder="Your answer…" />
      <div className="qactions">
        <button onClick={submit} disabled={busy || !answer.trim()}>{busy ? "Grading…" : last ? "Retake" : "Submit"}</button>
        {attempts.length > 0 && (
          <button className="ghost" onClick={() => setShowPast(!showPast)}>{showPast ? "Hide" : "Show"} past attempts</button>
        )}
      </div>
      {error && <div className="error">{error}</div>}

      {graded && (
        <div className={`grade ${graded.attempt.result}`}>
          <b>{graded.attempt.result.toUpperCase()}</b>
          <p>{graded.attempt.feedback}</p>
          {graded.missing.length > 0 && (
            <>
              <div className="label">Missing</div>
              <ul>{graded.missing.map((m) => <li key={m}>{m}</li>)}</ul>
            </>
          )}
          <div className="label">Model answer</div>
          <p>{graded.modelAnswer}</p>
          <div className="small">{graded.saved ? "Saved to progress." : graded.saveError}</div>
        </div>
      )}

      {showPast && (
        <ul className="past">
          {[...attempts].reverse().map((a, i) => (
            <li key={i}>
              <span className={`dot ${a.result}`} />
              <span className="small">{a.date} · {a.source} · {a.result}</span>
              <div className="past-answer">“{a.answer}”</div>
              <div className="note">{a.feedback}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function QuizClient({ quizzes, history }: { quizzes: ChapterQuiz[]; history: Record<string, Attempt[]> }) {
  const [password, setPassword] = useState("");
  useEffect(() => {
    try { setPassword(sessionStorage.getItem("chatpw") || ""); } catch {}
  }, []);
  function save(v: string) {
    setPassword(v);
    try { sessionStorage.setItem("chatpw", v); } catch {}
  }

  return (
    <>
      <label className="pw">
        Password
        <input type="password" value={password} onChange={(e) => save(e.target.value)} placeholder="required to grade" />
      </label>
      {quizzes.map((cq) =>
        cq.sets.map((s) => (
          <section key={s.id}>
            <h2>Chapter {cq.chapter} · pages {s.pages}</h2>
            {s.questions.map((q) => (
              <QuestionCard key={q.id} q={q} past={history[q.id] || []} password={password} />
            ))}
          </section>
        ))
      )}
    </>
  );
}
