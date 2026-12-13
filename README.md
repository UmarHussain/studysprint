# StudySprint

[Open the live demo](https://studysprint-umar-hussain-live-demo.vercel.app/) · [Requirements and test coverage](docs/requirements-traceability.md) · [Approved MVP specification](.scratch/studysprint-mvp/spec.md)

StudySprint is a shared flashcard app for short practice sessions. Create a deck, add questions and answers, then study every card once. The next round gives priority to cards you missed.

**The demo is public.** Anyone can read and add material and change a card’s priority by grading it. Use sample content only.

## Features

- Browse decks newest first with card counts. Review cards in creation order.
- Add decks and plain-text cards with inline validation. Intentional duplicates are allowed.
- Reveal each answer before choosing **Got it** or **Missed it**. A correct grade advances one box up to 5. A miss returns the card to box 1.
- Study lower boxes first, including box 5 in every round. Saved grades affect the next round without changing the current queue.
- Review confirmed totals and accuracy, start again from saved boxes or return to the deck. Controls support narrow screens and keyboard navigation.

## Architecture

Next.js App Router, React and TypeScript run on Vercel. Tailwind CSS provides styling. Supabase hosts PostgreSQL. Vitest, Testing Library and jsdom cover business rules, server operations and UI behaviour.

```mermaid
flowchart LR
  B[Browser]
  subgraph V[Next.js application on Vercel]
    R[Server Components]
    A[Server Actions]
    C[Server-only Supabase client]
    R -->|Read| C
    A -->|Validate and write| C
  end
  B -->|Open page| R
  B -->|Create or grade| A
  C --> D[(Supabase PostgreSQL)]
```

The browser keeps the current queue, revealed answer and confirmed grades in React state. The server calculates box changes and checks the expected box before saving. Only decks, cards and their current boxes persist.

## Repository guide

| Path | Contents |
| --- | --- |
| [app/](app/) | Deck list, deck detail and study routes, layouts and Server Actions |
| [components/](components/) | Forms, deck list, study controls and results |
| [lib/](lib/) | Validation, server operations, session reducer and scoring |
| [supabase/schema.sql](supabase/schema.sql) | Tables, constraints, row level security and grants |
| [tests/](tests/) | Automated tests |
| [.scratch/studysprint-mvp/](.scratch/studysprint-mvp/) | Frozen specification and five tickets |
| [docs/adr/](docs/adr/) | Architecture decisions and trade-offs |

## Local setup

1. Clone the repository and open its root directory. Use npm and a Node.js version compatible with the lockfile, such as Node.js 24.15 or later in the 24.x line.
2. Run `npm ci` to install the locked dependencies.
3. Create a Supabase project. In its SQL editor, run [schema.sql](supabase/schema.sql) once against an empty schema for these tables. It creates `public.decks` and `public.cards` with a foreign key, enables RLS and restricts direct access. Check that RLS is enabled on both tables and that no public policies exist. The script assumes Supabase roles and is not a repeatable migration.
4. Create an untracked `.env.local` in the project root. Supply the two server variables below from that project.
5. Run `npm run dev` and open [localhost:3000](http://localhost:3000). Restart the server after changing local configuration.

| Variable | Purpose |
| --- | --- |
| `SUPABASE_URL` | Supabase project API URL |
| `SUPABASE_SECRET_KEY` | Privileged server-side key for the same project |

Keep both variables in the server environment. Never use a `NEXT_PUBLIC_` prefix for the secret or commit environment files.

## Verification

After `npm ci`, the automated tests run without Supabase credentials. They use mocked database boundaries. Browser checks with real data require a configured project.

```sh
npm test
npm run check
npm run lint
npm run build
```

See the [traceability matrix](docs/requirements-traceability.md) for the six mandatory tests, coverage by story and deployment checks still open.

## Deploying on Vercel

1. Prepare the target Supabase project as above. Import the Git repository into Vercel using the Next.js preset and repository root.
2. Set the production branch to `master`. Configure both server variables for Production before building. Use a separate database for previews if needed.
3. With release approval, deploy and confirm the expected commit reaches **Ready**. Check the public URL, runtime logs and browser assets. Exercise validation, duplicate deck creation, counts, ordering and persistence after refresh using approved demo data.
4. On the next approved push to `master`, compare the commit with the automatic production deployment. [Ticket 02](.scratch/studysprint-mvp/issues/02-vercel-deployment.md) separates historical evidence from outstanding checks.

## Known limitations

- No authentication, ownership, private data, editing or deletion. [Database access](docs/adr/003-database-access-security.md) is restricted to the server for application requests.
- Refreshing or leaving discards the round. There is no score history or timed scheduling.
- [Creation retries](docs/adr/001-uuid-idempotency.md) rely on temporary form state. [Concurrent grades](docs/adr/004-assessment-concurrency.md) can require a restart and cannot guarantee exactly-once processing.
- [Cursor pagination](docs/adr/002-cursor-pagination.md) retrieves all matching rows before display. Large collections increase load time and memory use.
