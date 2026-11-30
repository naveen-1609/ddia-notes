import Link from "next/link";
import { getProgress, summarize } from "@/lib/progress";

export const dynamic = "force-dynamic";

export default async function ProgressPage() {
  const progress = await getProgress();
  const { counts, weak, total } = summarize(progress);
  const pct = (n: number) => `${(n / Math.max(total, 1)) * 100}%`;

  return (
    <div className="container prose">
      <h1>Progress</h1>
      <p className="muted">Live from the quiz log. Status is each question&apos;s latest attempt.</p>
      <div className="stats">
        <div><b>{counts.correct}</b><span>correct</span></div>
        <div><b>{counts.partial}</b><span>partial</span></div>
        <div><b>{counts.missed}</b><span>missed</span></div>
        <div><b>{counts.unanswered}</b><span>unanswered</span></div>
      </div>
      <div className="bar">
        <i style={{ width: pct(counts.correct), background: "var(--good)" }} />
        <i style={{ width: pct(counts.partial), background: "var(--warn)" }} />
        <i style={{ width: pct(counts.missed), background: "var(--bad)" }} />
      </div>

      <h2>Weak spots ({weak.length})</h2>
      {weak.length === 0 ? (
        <p>None open.</p>
      ) : (
        <ul className="weak">
          {weak.map((w) => (
            <li key={w.question.id}>
              <span className={`dot ${w.last.result}`} />
              <div>
                <Link href={`/quiz#${w.question.id}`}><b>Ch {w.chapter}: {w.question.topic}</b></Link>
                <div className="note">{w.last.feedback}</div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p><Link href="/quiz" className="cta">Take or retake the quiz →</Link></p>

      <h2>All attempts ({progress.attempts.length})</h2>
      <div className="session">
        <ul>
          {[...progress.attempts].reverse().map((a, i) => (
            <li key={i}>
              <span className={`dot ${a.result}`} />
              <b>{a.questionId}</b> — {a.result} <span className="small">· {a.date} · {a.source}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
