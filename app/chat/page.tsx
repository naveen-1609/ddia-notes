"use client";

import { useEffect, useRef, useState } from "react";

type Part = { type: "text"; text: string } | { type: "image_url"; image_url: { url: string } };
type Msg = { role: "user" | "assistant"; content: string | Part[] };
type Attachment = { name: string; kind: "image" | "text"; data: string };

const TEXT_EXT = /\.(txt|md|csv|json|sql|py|scala|yaml|yml|log)$/i;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_TEXT_CHARS = 60_000;

function readFile(file: File): Promise<Attachment> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    if (file.type.startsWith("image/")) {
      if (file.size > MAX_IMAGE_BYTES) return reject(new Error(`${file.name} is over 4 MB`));
      reader.onload = () => resolve({ name: file.name, kind: "image", data: String(reader.result) });
      reader.readAsDataURL(file);
    } else if (TEXT_EXT.test(file.name) || file.type.startsWith("text/")) {
      reader.onload = () => resolve({ name: file.name, kind: "text", data: String(reader.result).slice(0, MAX_TEXT_CHARS) });
      reader.readAsText(file);
    } else {
      reject(new Error(`${file.name}: only images and text/code files are supported for now`));
    }
  });
}

function textOf(m: Msg): string {
  if (typeof m.content === "string") return m.content;
  return m.content.filter((p): p is { type: "text"; text: string } => p.type === "text").map((p) => p.text).join("\n");
}

export default function ChatPage() {
  const [password, setPassword] = useState("");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try { setPassword(sessionStorage.getItem("chatpw") || ""); } catch {}
  }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, busy]);

  function savePassword(v: string) {
    setPassword(v);
    try { sessionStorage.setItem("chatpw", v); } catch {}
  }

  async function onFiles(files: FileList | null) {
    if (!files) return;
    setError("");
    for (const f of Array.from(files)) {
      try {
        const a = await readFile(f);
        setAttachments((prev) => [...prev, a]);
      } catch (e) {
        setError((e as Error).message);
      }
    }
  }

  async function send() {
    if (busy || (!input.trim() && attachments.length === 0)) return;
    const parts: Part[] = [];
    let text = input.trim();
    for (const a of attachments.filter((a) => a.kind === "text")) {
      text += `\n\n[Attached file: ${a.name}]\n${a.data}`;
    }
    if (text) parts.push({ type: "text", text });
    for (const a of attachments.filter((a) => a.kind === "image")) {
      parts.push({ type: "image_url", image_url: { url: a.data } });
    }
    const next: Msg[] = [...messages, { role: "user", content: parts }];
    setMessages(next);
    setInput("");
    setAttachments([]);
    setBusy(true);
    setError("");
    try {
      // Only send the last 20 messages to keep requests small.
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-chat-password": password },
        body: JSON.stringify({ messages: next.slice(-20) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
      setMessages([...next, { role: "assistant", content: data.reply }]);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container chat">
      <h1>Ask the notebook</h1>
      <p className="muted">A data engineering assistant that answers from these notes first, and says when it goes beyond them.</p>

      <label className="pw">
        Chat password
        <input type="password" value={password} onChange={(e) => savePassword(e.target.value)} placeholder="required" />
      </label>

      <div className="chat-log">
        {messages.length === 0 && (
          <div className="empty">Try: “Quiz me on OLTP vs OLAP” or attach a pipeline diagram and ask what's operational vs analytical.</div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role}`}>
            <div className="bubble-text">{textOf(m)}</div>
            {typeof m.content !== "string" &&
              m.content.filter((p) => p.type === "image_url").map((p, j) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={j} src={(p as { image_url: { url: string } }).image_url.url} alt="attachment" />
              ))}
          </div>
        ))}
        {busy && <div className="bubble assistant typing">Thinking…</div>}
        <div ref={endRef} />
      </div>

      {error && <div className="error">{error}</div>}

      {attachments.length > 0 && (
        <div className="chips">
          {attachments.map((a, i) => (
            <span key={i} className="chip">
              {a.kind === "image" ? "🖼" : "📄"} {a.name}
              <button onClick={() => setAttachments(attachments.filter((_, j) => j !== i))} aria-label="remove">×</button>
            </span>
          ))}
        </div>
      )}

      <div className="composer">
        <label className="attach" title="Attach image or text/code file">
          +
          <input type="file" multiple hidden onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
        </label>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
          placeholder="Ask anything about data systems…"
          rows={2}
        />
        <button onClick={send} disabled={busy}>Send</button>
      </div>
    </div>
  );
}
