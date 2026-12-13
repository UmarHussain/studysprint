# 004 · Condition grades on the expected box

**Status** — Accepted. Recorded retrospectively from the MVP implementation.

## Context

Visitors may grade the same card concurrently. A lost response can leave a write unresolved.

## Decision

Validate IDs, expected box and grade on the server. Compute the next box and update only the matching deck, card and expected box, including unchanged transitions. Confirm the returned ID and box. No matching row signals conflict. A mismatched response or ambiguous write signals uncertainty.

## Rationale

Only confirmed saves advance the queue and score. Confirmed failures retain the revealed answer for manual retry. Conflict or uncertainty clears progress, refreshes data and offers **Start fresh**. A matching box after reload cannot identify the writer.

## Alternatives

Blind retry could repeat a grade. Automatic database retries are disabled. The PRD excludes extra idempotency tables and saved sessions.

## Consequences and limitations

An unchanged box (miss at 1 or success at 5) or a change away and back can escape detection. Expected-box checks cannot guarantee exactly-once processing. A saved grade can survive even when its temporary score is discarded.

## Related tickets and evidence

Tickets 04 and 05. `app/study-actions.ts`, `lib/server/leitner.ts`, `lib/server/supabase.ts`, `lib/study.ts`, `components/study.tsx`. See `tests/study-save.test.ts`, `tests/study-rules.test.ts` and `tests/study-ui.test.tsx`.
