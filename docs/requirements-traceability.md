# MVP requirements traceability

All 31 [approved stories](../.scratch/studysprint-mvp/spec.md) map to [tickets](../.scratch/studysprint-mvp/issues/) and implemented behaviour at `7a70192`. **Complete** describes application scope. Ticket 02 separately checks production for stories 1–4.

Test names below refer to [tests/](../tests/) without the `.test.ts` or `.test.tsx` suffix. The deck and study pages are `app/decks/[id]/page.tsx` and `app/decks/[id]/study/page.tsx`. The creation forms are `components/deck-form.tsx` and `components/card-form.tsx`.

**Smoke** refers to the [Ticket 05](../.scratch/studysprint-mvp/issues/05-session-completion.md) local production build using real Supabase, keyboard navigation and Chrome viewport emulation. The public GET independently confirmed the homepage. The owner confirmed existing deck retrieval and automatic redeployment.

| ID | Story | Tickets | Implementation | Evidence | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | Public deck list | 01, 02 | app/page.tsx | Public GET, owner read check | Complete |
| 2 | Newest first and counts | 01, 02, 03 | lib/server/decks.ts, components/deck-list.tsx | operations, supabase, card-page | Complete¹ |
| 3 | Inline deck creation | 01, 02 | components/deck-form.tsx, app/actions.ts | form, operations, smoke | Complete¹ |
| 4 | Duplicate deck names | 01, 02 | lib/server/decks.ts | operations, supabase | Complete¹ |
| 5 | Deck details and card order | 03 | lib/server/cards.ts, deck page | card-server, card-page | Complete |
| 6 | Question, answer and box | 03 | deck page | card-page, smoke | Complete |
| 7 | Empty deck guidance | 03, 04 | deck and study pages | card-page, study-page, smoke | Complete |
| 8 | Inline card creation | 03 | components/card-form.tsx, app/actions.ts | card-form, card-server, smoke | Complete |
| 9 | Intentional duplicate cards | 03 | lib/server/cards.ts | card-server | Complete |
| 10 | Trim and validate fields | 01, 03 | lib/validation/deck.ts, lib/validation/card.ts | validation, card-validation, form, card-form | Complete |
| 11 | Retain failed submissions | 01, 03 | both creation forms | form, card-form | Complete |
| 12 | Block repeated submissions | 01, 03, 04 | both forms, components/study.tsx | form, card-form, study-ui | Complete |
| 13 | Start in box 1 | 03 | lib/server/cards.ts, supabase/schema.sql | card-server | Complete |
| 14 | Selected deck only | 04 | lib/server/supabase.ts, study page | card-server, study-page | Complete |
| 15 | Box, creation time and ID order | 04 | lib/server/cards.ts, lib/study.ts | study-rules, study-page | Complete |
| 16 | Fixed round including box 5 | 04, 05 | lib/study.ts | study-rules, study-ui, study-page | Complete |
| 17 | Deck name and progress | 04 | study page, components/study.tsx | study-page, study-ui | Complete |
| 18 | Reveal before grading | 04 | components/study.tsx, lib/study.ts | study-ui, smoke | Complete |
| 19 | Advance up to box 5 | 04 | lib/server/leitner.ts | study-rules, study-save | Complete |
| 20 | Miss resets to 1 without repeat | 04 | lib/server/leitner.ts, lib/study.ts | study-rules, study-save | Complete |
| 21 | Advance and score confirmed saves only | 04, 05 | app/study-actions.ts, lib/study.ts | study-save, study-ui | Complete |
| 22 | Retry confirmed failure | 04 | components/study.tsx | study-ui, study-save | Complete |
| 23 | Refresh uncertain writes without retry | 04 | lib/server/supabase.ts, components/study.tsx | study-save, study-ui | Complete |
| 24 | Restart unresolved session | 04, 05 | lib/study.ts, components/study.tsx | study-ui, two-tab smoke | Complete |
| 25 | Saved boxes survive exit or refresh | 04, 05 | app/study-actions.ts, lib/server/supabase.ts | study-save, refresh and deck return smoke | Complete |
| 26 | Fresh score each round | 05 | lib/study.ts, components/study.tsx | study-page, replay smoke | Complete |
| 27 | Totals and rounded accuracy | 05 | lib/study.ts, components/study.tsx | score, study-ui, smoke | Complete |
| 28 | Replay from latest boxes | 05 | study page, components/study.tsx | study-page, missed card first in smoke | Complete |
| 29 | Return to selected deck | 05 | components/study.tsx | study-page, smoke | Complete |
| 30 | Mobile flashcard and controls | 04, 05 | components/study.tsx, app/globals.css | Chrome viewport checks and layout review | Complete |
| 31 | Keyboard labels and focus | 01, 03, 04, 05 | both forms, components/study.tsx, app/globals.css | form, card-form, study-ui, keyboard smoke | Complete |

¹ [Ticket 02](../.scratch/studysprint-mvp/issues/02-vercel-deployment.md) remains partially verified. Check production validation, creation, intentional duplicates, ordering, counts and refresh persistence. Inspect browser assets and runtime logs. The owner’s **Ready** evidence covers `5d6e019`, without establishing which revision is currently live.

## Automated test progression

| Ticket | Implementation commit | Cumulative cases |
| --- | --- | ---: |
| 01 · Decks | `7d2f17d` | 27 |
| 03 · Cards | `41b96c5` | 56 |
| 04 · Study | `8c9c49f` | 93 |
| 05 · Results | `7a70192` | 102 |

The earlier counts are historical milestones supplied for this review. Only the current suite was rerun during the documentation review. All 102 tests passed across 13 files. The tests use mocked database boundaries.

## Mandatory assignment tests

Cases 1–4 are in [study-rules.test.ts](../tests/study-rules.test.ts). Cases 5–6 are in [card-validation.test.ts](../tests/card-validation.test.ts).

| Case | Ticket | Expected behaviour | Result |
| --- | --- | --- | --- |
| 1 | 04 | Correct in box 2 advances to 3 | Pass |
| 2 | 04 | Correct in box 5 stays in 5 | Pass |
| 3 | 04 | Miss in box 4 resets to 1 | Pass |
| 4 | 04 | Boxes 3, 1, 2 start with box 1 | Pass |
| 5 | 03 | Empty front returns `Front is required` | Pass |
| 6 | 03 | A 201-character back is rejected | Pass |
