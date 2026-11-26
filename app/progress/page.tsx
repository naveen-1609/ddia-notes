import { getProgress } from "@/lib/content";

export default function ProgressPage() {
  const { sessions, weakSpots } = getProgress();
  const all = sessions.flatMap((s) => s.results);
  const count = (r: string) => all.filter((x) => x.result === r).length;

  return (
    <div className="container prose">
      <h1>Progress</h1>
      <div className="stats">
        <div><b>{count("correct")}</b><span>correct</span></div>
        <div><b>{count("partial")}</b><span>partial</span></div>
        <div><b>{count("missed")}</b><span>missed</span></div>
        <div><b>{count("skipped")}</b><span>skipped</span></div>
      </div>

      <h2>Weak spots</h2>
      <ul className="weak">
        {weakSpots.map((w) => (
          <li key={w.topic} className={w.status}>
            <span className={`pill ${w.status === "open" ? "in-progress" : "done"}`}>{w.status}</span>
            Ch {w.chapter}: {w.topic}
          </li>
        ))}
      </ul>

      <h2>Sessions</h2>
      {sessions.map((s) => (
        <div key={s.date + s.pages} className="session">
          <div className="session-head">{s.date} · Chapter {s.chapter} · pages {s.pages}</div>
          <ul>
            {s.results.map((r) => (
              <li key={r.question}><span className={`dot ${r.result}`} />{r.question} — {r.result}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
