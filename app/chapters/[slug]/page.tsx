import { notFound } from "next/navigation";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { diagramComponents } from "@/components/diagrams";
import Link from "next/link";
import { getChapterSource, listChapters } from "@/lib/content";
import { getProgress, listQuizzes } from "@/lib/progress";

export const dynamic = "force-dynamic";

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

  const progress = await getProgress();
  const questions = listQuizzes()
    .filter((q) => q.chapter === frontmatter.chapter)
    .flatMap((q) => q.sets.flatMap((s) => s.questions));
  const latest = new Map(progress.attempts.map((a) => [a.questionId, a]));

  return (
    <article className="container prose">
      <div className="chapter-head">
        <div className="eyebrow">Chapter {frontmatter.chapter} · pages {frontmatter.pagesCovered}</div>
        <h1>{frontmatter.title}</h1>
      </div>
      {content}

      {questions.length > 0 && (
        <section className="quiz-log">
          <h2>My quiz status</h2>
          <div className="session">
            <ul>
              {questions.map((q) => {
                const a = latest.get(q.id);
                return (
                  <li key={q.id}>
                    <span className={`dot ${a?.result ?? "unanswered"}`} />
                    <b>{q.topic}</b> — {a?.result ?? "unanswered"}
                    {a && a.result !== "correct" && <div className="note">{a.feedback}</div>}
                  </li>
                );
              })}
            </ul>
          </div>
          <p><Link href="/quiz" className="cta">Answer or retake these questions →</Link></p>
        </section>
      )}
    </article>
  );
}
