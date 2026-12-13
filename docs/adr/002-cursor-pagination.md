# 002 · Read complete collections using an ID cursor

**Status** — Accepted. Recorded retrospectively from the MVP implementation.

## Context

Supabase may return fewer rows than requested, silently shortening a deck list or study round.

## Decision

`readDecks` and `readDeck` request up to 500 rows in ascending ID order, then IDs greater than the last returned ID until a page is empty. Deck reads include aggregate counts. Card pages retain the selected deck filter.

## Rationale

A unique cursor separates retrieval from display order. Sort complete collections by creation time, newest decks and oldest cards first, breaking ties by ascending ID. Stable box sorting preserves the order within each box.

## Alternatives

One request or stopping on a short page can omit rows. Offset boundaries can shift when an earlier row is inserted.

## Consequences and limitations

Reads require a final empty request and memory for all rows. Separate pages do not form a snapshot. A concurrent insert behind the cursor may only appear on reload.

## Related tickets and evidence

Tickets 01, 03–05. `lib/server/supabase.ts`, `lib/server/decks.ts`, `lib/server/cards.ts`, `lib/study.ts`. See capped-page and insertion tests in `tests/supabase.test.ts` and `tests/card-server.test.ts`.
