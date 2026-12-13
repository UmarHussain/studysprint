# 05: Session completion, scoring and replay

Status: ready-for-agent
Implementation status: Not started
Blocked by: 04
User stories: 16, 21, 24, 25, 26, 27, 28, 29, 30, 31

## Objective

Learners can review accurate results, start another round from current shared boxes or return to the same deck.

## Scope and implementation tasks

- Extend Ticket 04’s basic completion message on the study page. Derive final results from its confirmed outcomes using one pure scoring calculation. Reuse its progression and temporary state without parallel counters, a second grading path or persisted statistics.
- Show total studied, correct, incorrect and nearest-whole-percent accuracy. Provide Study Again and Back to Deck.
- Reuse Ticket 04’s fresh-session flow to reset temporary state and reload the latest ordered cards. Verify the complete MVP journey.

## Acceptance criteria

- [ ] Results appear only after the last confirmed save. Total studied equals correct plus incorrect. Failed, pending and unresolved writes receive no credit.
- [ ] Study Again starts at the first card with a clean score and newly loaded box order, including previously missed cards.
- [ ] Back to Deck opens the selected deck. Exit and refresh discard temporary progress while preserving saved boxes.
- [ ] Results and navigation are accessible on mobile and by keyboard. No session scores or history are stored in Supabase.
- [ ] All six mandatory tests and the complete manual smoke test pass.

## Required tests

- Test mixed grades, one card, 0%, 100%, two of three rounding to 67%, totals and reset.
- Verify final success versus pending or failed persistence, repeated clicks, unresolved outcomes, a clean restart and ordering from freshly loaded cards.
- Smoke-test with actual Supabase from deck creation through empty guidance, validation, adding cards, both grades, failure handling and refresh. Complete a round, verify results, replay with updated order and return to the deck. Check mobile layout, keyboard focus and persistence.

## Delivery constraints

Follow the frozen StudySprint MVP specification and its exclusions. Work one ticket at a time with an approved plan before coding. Obtain approval for packages, Git changes to history, pushes and deployments. Use the frontend-design skill for UI work. Keep controls labelled and focus visible. Write tests before logic, prioritizing applicable mandatory tests. Test observable behaviour with Vitest using pure TypeScript and mocked database dependencies for operations where appropriate. Unit tests require no live credentials. Never delete or weaken tests to make them pass. Run npm test, npm run lint and npm run build.
