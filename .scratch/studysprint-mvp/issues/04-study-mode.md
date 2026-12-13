# 04: Interactive study mode and Leitner persistence

Status: ready-for-agent
Implementation status: Completed
Blocked by: 03
User stories: 7, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 30, 31

## Objective

Learners can study a complete round, save each grade and see a basic completion message without waiting for Ticket 05.

## Scope and implementation tasks

- Start only from a non-empty deck. Load its latest saved cards. Fix the starting queue by box, creation time and ID, all ascending.
- Own session progression and temporary React state, including queue, position, answer visibility and confirmed assessment outcomes. Provide this single source of truth to Ticket 05. Clear temporary state on exit or refresh.
- Show the deck name, position, total and a large readable flashcard. Reveal the answer with Show Answer before enabling distinct Got it and Missed it controls.
- Calculate transitions on the server and save immediately with an expected-current-box condition, including unchanged boxes. Document that this cannot guarantee exactly-once processing or detect all concurrent changes, including a box returning to its previous value.
- Handle pending, failed, conflicting and uncertain writes. Display a basic “Session complete” message after the final confirmed assessment.

## Acceptance criteria

- [x] Each starting card appears once, including box 5. No other deck’s cards appear. Misses and saved box changes never reorder or extend the queue.
- [x] Got it advances one box up to 5. Missed it resets to 1. Confirmed changes survive refresh and exit.
- [x] Disable repeated grading while pending. Record one outcome and advance or finish only after successful persistence. Pending or failed writes never increase either count, advance or finish.
- [x] On confirmed failure, show an error, keep the current card and revealed answer, and allow manual retry.
- [x] On conflict or uncertainty reload persisted data without blindly retrying. If success cannot be established, discard temporary progress and offer a fresh start without awarding credit.
- [x] The final confirmed grade displays the basic completion message. The entire round works on mobile and by keyboard.

## Required tests

- [x] Mandatory test 1. A card in box 2 answered correctly moves to box 3.
- [x] Mandatory test 2. A card in box 5 answered correctly stays in box 5.
- [x] Mandatory test 3. A card in box 4 answered incorrectly returns to box 1.
- [x] Mandatory test 4. Given cards in boxes 3, 1, and 2, the box-1 card is selected first.
- Test both grades in every box, selected-deck filtering, time and ID ties, fixed traversal and no repeats after misses.
- Test duplicate clicks, unchanged boxes, pending and failed writes including the last card, confirmed retries, one outcome per success, stale boxes, uncertain writes, reload and unresolved recovery.
- Smoke-test both grades, refresh, failure recovery and the basic completion message with actual Supabase. Check mobile controls and keyboard focus.

## Delivery constraints

Follow the frozen StudySprint MVP specification and its exclusions. Work one ticket at a time with an approved plan before coding. Obtain approval for packages, Git changes to history, pushes and deployments. Use the frontend-design skill for UI work. Keep controls labelled and focus visible. Write tests before logic, prioritizing applicable mandatory tests. Test observable behaviour with Vitest using pure TypeScript and mocked database dependencies for operations where appropriate. Unit tests require no live credentials. Never delete or weaken tests to make them pass. Run npm test, npm run lint and npm run build.

## Implementation Notes

`8c9c49f` added `app/decks/[id]/study/page.tsx`, `components/study.tsx` and `lib/study.ts`. The reducer fixes a queue by stable box sort over chronological cards. Confirmed outcomes determine position. Ticket 05 extended the initial completion message.

## Significant Technical Decisions

`app/study-actions.ts` computes grades through `lib/server/leitner.ts`. A conditional update must return the expected ID and result before progression. Confirmed failure permits manual retry. Conflict or uncertainty discards progress, refreshes data and offers a fresh start because matching values cannot prove authorship. See ADR 004.

## Verification Results

Historical suite size: 93. `tests/study-rules.test.ts` covers mandatory cases 1–4. `tests/study-save.test.ts`, `tests/study-page.test.tsx` and `tests/study-ui.test.tsx` exercise writes, ordering and recovery. Ticket 05’s local Supabase run reproduced a stale grade across two tabs and verified refresh and restart.

## Known Limitations

An unchanged box or a change away and back can evade detection. There is no exactly-once guarantee. Refresh loses temporary progress while saved boxes persist.

## Acceptance Criteria Status

6/6 recorded complete. Confirmed failures and uncertain responses have automated coverage. The live conflict exercise was a separate check.
