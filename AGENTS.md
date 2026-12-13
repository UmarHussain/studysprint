## Agent skills

### Issue tracker

Track issues and specs in local Markdown under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Use the five default triage labels in each issue’s status field. See `docs/agents/triage-labels.md`.

### Domain docs

Use a single root glossary and architecture decisions in `docs/adr/`. See `docs/agents/domain.md`.

# StudySprint

A flashcard app: decks of cards, study mode with Leitner boxes.

The PRD and tickets are in this repo
(created by $to-spec and $to-tickets).

## Stack

Next.js (App Router, TypeScript), Tailwind,
Supabase Postgres, Vitest.

Deployed on Vercel.
Package manager: npm.
No AI or paid APIs.

## Commands

- npm run dev
- npm test
- npm run lint
- npm run build

## Rules

- One ticket at a time.
- Show a plan and wait for approval before coding.
- Write tests first for all logic.
- Never delete or weaken a test to make it pass.
- Secrets only from process.env.
- Never print or commit .env files.
- SUPABASE_SECRET_KEY is server-only: use it only
  in server code, never in client components.
- Validate input on the server: card front and back
  are required, max 200 characters each.
- Ask before adding any new npm package.
- Keep files under ~200 lines.
- Prefer simple, readable code.

## Additional Rules

- Do not implement features outside the approved PRD.
- Do not commit, merge, push or deploy without
  my explicit approval.
