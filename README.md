# DDIA Notebook

My study notebook for *Designing Data-Intensive Applications* (2nd ed.): chapter write-ups and diagrams in my own words, a quiz log, and an AI assistant that answers from these notes.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

## Environment variables

| Name | Purpose |
|---|---|
| `OPENAI_API_KEY` | Your OpenAI key (placeholder until you replace it) |
| `OPENAI_MODEL` | Model for the assistant (default `gpt-4o-mini`; check OpenAI's current list) |
| `CHAT_PASSWORD` | Required to use the chat, so visitors to the public site can't use up your credits |

## Deploy (Vercel)

1. Import this repo at vercel.com/new.
2. Add the three environment variables above.
3. Deploy. Each push to `main` redeploys.

## Structure

- `content/chapters/*.mdx` — one file per chapter (notes + diagram tags)
- `content/progress.json` — quiz results and weak spots
- `components/diagrams.tsx` — diagrams used in the notes
- `app/api/chat/route.ts` — AI assistant; sends all notes as context

## Copyright

Notes are summaries in my own words. No book text is reproduced. Buy the book.
