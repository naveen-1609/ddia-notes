import Link from "next/link";
import { listChapters, getProgress } from "@/lib/content";

export default function Home() {
  const chapters = listChapters();
  const progress = getProgress();
  const openWeak = progress.weakSpots.filter((w) => w.status === "open").length;

  return (
    <div className="container">
      <section className="hero">
        <h1>Designing Data-Intensive Applications</h1>
        <p>
          A chapter-by-chapter notebook: short write-ups, diagrams, and the spots I got wrong when quizzed.
          Updated as I read.
        </p>
        <div className="stats">
          <div><b>{chapters.length}</b><span>chapters started</span></div>
          <div><b>{progress.sessions.length}</b><span>quiz sessions</span></div>
          <div><b>{openWeak}</b><span>open weak spots</span></div>
        </div>
      </section>

      <section className="chapter-list">
        {chapters.map((c) => (
          <Link key={c.slug} href={`/chapters/${c.slug}`} className="chapter-card">
            <div className="chapter-num">{String(c.chapter).padStart(2, "0")}</div>
            <div>
              <h2>{c.title}</h2>
              <p>{c.summary}</p>
              <div className="meta">
                <span className={`pill ${c.status}`}>{c.status.replace("-", " ")}</span>
                <span>pages {c.pagesCovered}</span>
              </div>
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
