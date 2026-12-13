# 04: Interactive study mode and Leitner persistence

Status: ready-for-agent
Implementation status: Not started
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

- [ ] Each starting card appears once, including box 5. No other deck’s cards appear. Misses and saved box changes never reorder or extend the queue.
- [ ] Got it advances one box up to 5. Missed it resets to 1. Confirmed changes survive refresh and exit.
- [ ] Disable repeated grading while pending. Record one outcome and advance or finish only after successful persistence. Pending or failed writes never increase either count, advance or finish.
- [ ] On confirmed failure, show an error, keep the current card and revealed answer, and allow manual retry.
- [ ] On conflict or uncertainty reload persisted data without blindly retrying. If success cannot be established, discard temporary progress and offer a fresh start without awarding credit.
- [ ] The final confirmed grade displays the basic completion message. The entire round works on mobile and by keyboard.

## Required tests

- [ ] Mandatory test 1. A card in box 2 answered correctly moves to box 3.
- [ ] Mandatory test 2. A card in box 5 answered correctly stays in box 5.
- [ ] Mandatory test 3. A card in box 4 answered incorrectly returns to box 1.
- [ ] Mandatory test 4. Given cards in boxes 3, 1, and 2, the box-1 card is selected first.
- Test both grades in every box, selected-deck filtering, time and ID ties, fixed traversal and no repeats after misses.
- Test duplicate clicks, unchanged boxes, pending and failed writes including the last card, confirmed retries, one outcome per success, stale boxes, uncertain writes, reload and unresolved recovery.
- Smoke-test both grades, refresh, failure recovery and the basic completion message with actual Supabase. Check mobile controls and keyboard focus.

## Delivery constraints

Follow the frozen StudySprint MVP specification and its exclusions. Work one ticket at a time with an approved plan before coding. Obtain approval for packages, Git changes to history, pushes and deployments. Use the frontend-design skill for UI work. Keep controls labelled and focus visible. Write tests before logic, prioritizing applicable mandatory tests. Test observable behaviour with Vitest using pure TypeScript and mocked database dependencies for operations where appropriate. Unit tests require no live credentials. Never delete or weaken tests to make them pass. Run npm test, npm run lint and npm run build.
