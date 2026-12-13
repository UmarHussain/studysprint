# 03: Card creation and deck details

Status: ready-for-agent
Implementation status: Not started
Blocked by: 01
User stories: 2, 5, 6, 7, 8, 9, 10, 11, 12, 13, 31

## Objective

Visitors can open a deck, add plain-text flashcards and review its saved contents.

## Scope and implementation tasks

- Link the homepage to deck details. Fetch only the selected deck and its cards server-side. Show the name, count, questions, answers and boxes.
- Build an inline form and Server Action. Trim and validate both fields on client and server. Require 1–200 characters each. Refresh detail and homepage counts after creation.
- Provide empty-deck guidance and prevent study of empty decks. Ticket 04 connects the study workflow.

## Acceptance criteria

- [ ] Show cards oldest first with ID breaking creation-time ties. Empty decks invite card creation and disable study.
- [ ] New cards belong to the selected deck, start in box 1 and survive refresh. Intentional duplicates are accepted.
- [ ] Reject blank or overlong fields inline. Preserve both inputs on failure, block pending double submissions and allow manual retry after confirmed failure.
- [ ] Both counts reflect saved cards. The form supports mobile and keyboard use.

## Required tests

- [ ] Mandatory test 5. A card with an empty front is rejected with "Front is required".
- [ ] Mandatory test 6. A card with a 201-character back is rejected.
- Test both fields for empty, whitespace-only, trimmed, 1-, 200- and 201-character values. Verify server rejection, deck association, initial box, intentional duplicates, pending submissions, failure and retry, ordering and counts.
- Smoke-test empty guidance, inline errors, creation, refresh and isolation across two decks using actual Supabase. Check mobile layout and keyboard focus.

## Delivery constraints

Follow the frozen StudySprint MVP specification and its exclusions. Work one ticket at a time with an approved plan before coding. Obtain approval for packages, Git changes to history, pushes and deployments. Use the frontend-design skill for UI work. Keep controls labelled and focus visible. Write tests before logic, prioritizing applicable mandatory tests. Test observable behaviour with Vitest using pure TypeScript and mocked database dependencies for operations where appropriate. Unit tests require no live credentials. Never delete or weaken tests to make them pass. Run npm test, npm run lint and npm run build.
