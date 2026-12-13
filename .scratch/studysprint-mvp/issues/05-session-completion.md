# 05: Session completion, scoring and replay

Status: ready-for-agent
Implementation status: Completed
Blocked by: 04
User stories: 16, 21, 24, 25, 26, 27, 28, 29, 30, 31

## Objective

Learners can review accurate results, start another round from current shared boxes or return to the same deck.

## Scope and implementation tasks

- Extend Ticket 04’s basic completion message on the study page. Derive final results from its confirmed outcomes using one pure scoring calculation. Reuse its progression and temporary state without parallel counters, a second grading path or persisted statistics.
- Show total studied, correct, incorrect and nearest-whole-percent accuracy. Provide Study Again and Back to Deck.
- Reuse Ticket 04’s fresh-session flow to reset temporary state and reload the latest ordered cards. Verify the complete MVP journey.

## Acceptance criteria

- [x] Results appear only after the last confirmed save. Total studied equals correct plus incorrect. Failed, pending and unresolved writes receive no credit.
- [x] Study Again starts at the first card with a clean score and newly loaded box order, including previously missed cards.
- [x] Back to Deck opens the selected deck. Exit and refresh discard temporary progress while preserving saved boxes.
- [x] Results and navigation are accessible on mobile and by keyboard. No session scores or history are stored in Supabase.
- [x] All six mandatory tests and the complete manual smoke test pass.

## Required tests

- Test mixed grades, one card, 0%, 100%, two of three rounding to 67%, totals and reset.
- Verify final success versus pending or failed persistence, repeated clicks, unresolved outcomes, a clean restart and ordering from freshly loaded cards.
- Smoke-test with actual Supabase from deck creation through empty guidance, validation, adding cards, both grades, failure handling and refresh. Complete a round, verify results, replay with updated order and return to the deck. Check mobile layout, keyboard focus and persistence.

## Delivery constraints

Follow the frozen StudySprint MVP specification and its exclusions. Work one ticket at a time with an approved plan before coding. Obtain approval for packages, Git changes to history, pushes and deployments. Use the frontend-design skill for UI work. Keep controls labelled and focus visible. Write tests before logic, prioritizing applicable mandatory tests. Test observable behaviour with Vitest using pure TypeScript and mocked database dependencies for operations where appropriate. Unit tests require no live credentials. Never delete or weaken tests to make them pass. Run npm test, npm run lint and npm run build.

## Implementation Notes

`7a70192` added `scoreSession` in `lib/study.ts` and a results section in `components/study.tsx`. Only confirmed grades contribute. Empty input gives 0%. Results appear after the last confirmed save, with **Study Again** and **Back to Deck**.

## Significant Technical Decisions

Multiplying before division in `Math.round(100 * correct / totalStudied)` avoids rounding 57/200 down to 28%. Division first produced 28.499999999999996 instead of 28.5. A native GET reloads the dynamic study route and remounts the reducer from current boxes. Refreshing props alone preserves the existing queue.

## Verification Results

102 tests at completion. `tests/score.test.ts` covers rounding, including 57/200 → 29%. `tests/study-ui.test.tsx` and `tests/study-page.test.tsx` cover confirmation, replay and navigation. TypeScript, lint and production build passed locally.

The local production build with real Supabase returned 3 studied, 2 correct, 1 incorrect and 67%. Replay started with the missed card and finished at 100%. Chrome exercised keyboard focus, return navigation and saved boxes. Results fit emulated 320 × 568 and 375 × 667 viewports without horizontal overflow.

## Known Limitations

Scores exist only for the current round. The browser run preceded the final rounding-only correction, which was verified by regression test. No production smoke result is inferred.

## Acceptance Criteria Status

5/5 complete. All six mandatory tests pass. See the [traceability matrix](../../../docs/requirements-traceability.md).
