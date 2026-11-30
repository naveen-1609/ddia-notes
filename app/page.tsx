import Link from "next/link";
import { listChapters } from "@/lib/content";
import { getProgress, summarize } from "@/lib/progress";

export const dynamic = "force-dynamic";

export default async function Home() {
  const chapters = listChapters();
  const { counts, weak, total } = summarize(await getProgress());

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
          <div><b>{counts.correct}/{total}</b><span>questions correct</span></div>
          <div><b>{weak.length}</b><span>open weak spots</span></div>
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
