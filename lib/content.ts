import fs from "fs";
import path from "path";
import matter from "gray-matter";

const CHAPTER_DIR = path.join(process.cwd(), "content", "chapters");

export type ChapterMeta = {
  slug: string;
  chapter: number;
  title: string;
  pagesCovered: string;
  status: "not-started" | "in-progress" | "done";
  summary: string;
};

function chapterFiles(): string[] {
  return fs
    .readdirSync(CHAPTER_DIR)
    .filter((f) => f.endsWith(".mdx"))
    .sort();
}

export function listChapters(): ChapterMeta[] {
  return chapterFiles().map((file) => {
    const raw = fs.readFileSync(path.join(CHAPTER_DIR, file), "utf8");
    const { data } = matter(raw);
    return { slug: file.replace(/\.mdx$/, ""), ...(data as Omit<ChapterMeta, "slug">) };
  });
}

export function getChapterSource(slug: string): string | null {
  const file = path.join(CHAPTER_DIR, `${slug}.mdx`);
  if (!fs.existsSync(file)) return null;
  return fs.readFileSync(file, "utf8");
}

/** All notes as plain text for the AI assistant (diagram components stripped). */
export function getNotebookText(): string {
  return chapterFiles()
    .map((file) => {
      const raw = fs.readFileSync(path.join(CHAPTER_DIR, file), "utf8");
      const { data, content } = matter(raw);
      const body = content.replace(/^\s*<[A-Z][A-Za-z]*\s*\/>\s*$/gm, "").trim();
      return `# Chapter ${data.chapter}: ${data.title} (pages covered: ${data.pagesCovered})\n\n${body}`;
    })
    .join("\n\n---\n\n");
}
