import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "DDIA Notebook",
  description: "My study notes on Designing Data-Intensive Applications (2nd ed.), written in my own words.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <Link href="/" className="brand">DDIA<span>notebook</span></Link>
          <nav>
            <Link href="/">Chapters</Link>
            <Link href="/quiz">Quiz</Link>
            <Link href="/progress">Progress</Link>
            <Link href="/chat">Ask AI</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          Personal study notes on <i>Designing Data-Intensive Applications</i>, 2nd ed. (Kleppmann &amp; Riccomini).
          Summaries are my own words; read the book for the full picture.
        </footer>
      </body>
    </html>
  );
}
