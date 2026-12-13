# 003 · Keep privileged database access on the server

**Status** — Accepted. Recorded retrospectively from the MVP implementation.

## Context

All visitors share decks, cards and grades without signing in. The database credential is privileged.

## Decision

Server Components read data. Server Actions validate mutations. The `server-only` client reads `SUPABASE_URL` and `SUPABASE_SECRET_KEY` from `process.env` and disables auth session persistence, automatic token refresh and URL session detection.

## Rationale

The schema enables RLS, creates no public policies and revokes both tables’ privileges from `anon` and `authenticated`. It grants `service_role` select and insert on both tables plus update on cards and revokes truncate, references and trigger privileges. Server checks restrict what visitors can do through the app.

## Alternatives

Direct browser database access would require a different authorization design. The PRD excludes public policies and user accounts.

## Consequences and limitations

Visitors can read and add shared content and change shared boxes. RLS does not isolate visitors or constrain a service role that bypasses it. The script does not establish the absence of other pre-existing grants. Verify effective permissions and deployed assets separately.

## Related tickets and evidence

Tickets 01–05. `supabase/schema.sql`, `lib/server/supabase.ts`, `app/actions.ts`, `app/study-actions.ts`. `tests/operations.test.ts`, `tests/card-server.test.ts` and `tests/study-save.test.ts` cover application checks without auditing live permissions.
