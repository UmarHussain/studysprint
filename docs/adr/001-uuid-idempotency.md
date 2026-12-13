# 001 · Reuse the row UUID for creation retries

**Status** — Accepted. Recorded retrospectively from the MVP implementation.

## Context

A lost response can hide a successful insert. Identical submissions can also be intentional.

## Decision

Each form keeps a temporary UUID v4 from `crypto.randomUUID()` and the normalized payload in a React ref. Reuse that ID on manual retry with unchanged input. A changed submission, success or confirmed conflict leads to a new ID next time. The server validates the supplied ID and uses it as the primary key.

## Rationale

On a unique violation (`23505`), look up the ID. Accept a matching deck name or matching deck ID, front and back for a card. Ignore its mutable box. Different content signals conflict. An inconclusive lookup leaves the result uncertain. No row is overwritten.

## Alternatives

Relying solely on the SQL UUID default gives each retry a fresh ID. Content uniqueness would block deliberate duplicates. The PRD excludes extra idempotency tables.

## Consequences and limitations

Leaving the form loses the retry reference. The UUID of a saved row persists. This protection applies only to creation.

## Related tickets and evidence

Tickets 01 and 03. `components/deck-form.tsx`, `components/card-form.tsx`, `lib/validation/uuid.ts`, `lib/server/supabase.ts`. See `tests/form.test.tsx`, `tests/card-form.test.tsx`, `tests/supabase.test.ts` and `tests/card-server.test.ts`.
