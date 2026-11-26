import { notFound } from "next/navigation";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { diagramComponents } from "@/components/diagrams";
import { getChapterSource, listChapters, getProgress } from "@/lib/content";

export function generateStaticParams() {
  return listChapters().map((c) => ({ slug: c.slug }));
}

type Frontmatter = { chapter: number; title: string; pagesCovered: string; status: string };

export default async function ChapterPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const source = getChapterSource(slug);
  if (!source) notFound();

  const { content, frontmatter } = await compileMDX<Frontmatter>({
    source,
    components: diagramComponents,
    options: { parseFrontmatter: true, mdxOptions: { remarkPlugins: [remarkGfm] } },
  });

  const sessions = getProgress().sessions.filter((s) => s.chapter === frontmatter.chapter);

  return (
    <article className="container prose">
      <div className="chapter-head">
        <div className="eyebrow">Chapter {frontmatter.chapter} · pages {frontmatter.pagesCovered}</div>
        <h1>{frontmatter.title}</h1>
      </div>
      {content}

      {sessions.length > 0 && (
        <section className="quiz-log">
          <h2>My quiz log</h2>
          {sessions.map((s) => (
            <div key={s.date + s.pages} className="session">
              <div className="session-head">{s.date} · pages {s.pages}</div>
              <ul>
                {s.results.map((r) => (
                  <li key={r.question}>
                    <span className={`dot ${r.result}`} />
                    <b>{r.question}</b> — {r.result}
                    {r.note && <div className="note">{r.note}</div>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
    </article>
  );
}
