# StudySprint MVP

Status: ready-for-agent

## Problem Statement

I want to practise a deck in one short sitting, starting with questions I find difficult. I need a chance to recall the answer before seeing it, a clear stopping point and a way to tell how I did. If I leave early, I want the answers I already graded to influence the next session.

## Solution

Visitors create decks, add plain-text question and answer cards, and study one deck at a time. Everyone sees the same decks, cards and Leitner boxes. Scores belong only to the current session. There is no ownership or user-to-user sharing workflow.

Each session covers the deck once, starting with the lowest Leitner boxes. After revealing an answer, the visitor grades their recall. Each saved assessment determines the card’s priority next time. A summary closes the session and offers another round.

## User Stories

1. As a visitor, I want to open the shared deck list without signing in, so that I can begin immediately.
2. As a visitor, I want to see the newest decks first with their card counts, so that I can find recent material and judge the session length.
3. As a visitor, I want to create a deck by entering just its name, so that I can organise a topic quickly.
4. As a visitor, I want to reuse a deck name, so that another visitor’s choice does not block mine.
5. As a visitor, I want to see a deck’s name, size and cards in creation order, so that I can review its contents before studying.
6. As a visitor, I want to see each question, answer and box together, so that I can check the material and its current priority.
7. As a visitor, I want an empty deck to direct me to add a card, so that I know how to make it ready for study.
8. As a visitor, I want to enter a question and answer directly in the deck, so that I can add material without leaving the page.
9. As a visitor, I want to be able to repeat a question and answer, so that intentional duplicates are allowed.
10. As a visitor, I want surrounding spaces removed and inline feedback on blank or overlong fields, so that I can correct my input.
11. As a visitor, I want my entries preserved after a failed save, so that I can retry without retyping.
12. As a visitor, I want pending submissions to block repeated clicks, so that I avoid accidental duplicate records or grades.
13. As a learner, I want new cards to start in box 1, so that unfamiliar material receives early attention.
14. As a learner, I want to study only the selected deck, so that I can focus on one topic.
15. As a learner, I want lower boxes first and older cards first within each box, so that review follows a predictable priority.
16. As a learner, I want a fixed round containing each starting card once, including box 5, so that I know how much work remains.
17. As a learner, I want to see the deck name and my position out of the total, so that I can track progress.
18. As a learner, I want the answer hidden until I choose Show Answer, so that I can try recalling it independently.
19. As a learner, I want to choose Got it after checking the answer, so that the card moves up one box until it reaches box 5.
20. As a learner, I want Missed it to return a card to box 1 without repeating it this round, so that I can revisit it next time.
21. As a learner, I want my score and position to change only after a successful save, so that the summary counts confirmed assessments.
22. As a learner, I want a clear error and the answer still visible after a confirmed save failure, so that I can retry the same assessment.
23. As a learner, I want the app to check saved progress when a write is uncertain, so that I avoid grading a card twice.
24. As a learner, I want a fresh start if a conflict cannot be resolved, so that I can continue from the latest shared boxes.
25. As a learner, I want saved box changes to survive leaving or refreshing, so that completed work carries forward.
26. As a learner, I want each new round to start with a clean score, so that it measures only that round.
27. As a learner, I want a final total, correct count, incorrect count and accuracy percentage, so that I can judge my recall.
28. As a learner, I want Study Again to use the latest saved boxes, so that the next round reflects recent assessments.
29. As a learner, I want Back to Deck to return to the same deck, so that I can review its cards or add more.
30. As a mobile learner, I want a large readable flashcard and distinct grading buttons, so that I can study comfortably on a small screen.
31. As a keyboard user, I want labelled controls and visible focus, so that I can create and study cards without a pointer.

## Implementation Decisions

### Pages and acceptance criteria

- `/` lists decks newest first with names and card counts. Create a deck inline using its name.
- `/decks/[id]` shows the deck name, card count and cards oldest first. Show each question, answer and box. Add cards inline. For an empty deck, disable study and invite the visitor to add cards.
- `/decks/[id]/study` shows the deck name, position and total, and a large question card. **Show Answer** reveals the answer before **Got it** and **Missed it** become available. Show results on this route.
- Use creation time for chronological ordering and ID as the final tie-breaker.

### Study and scoring

1. At session start, load the latest persisted cards for the selected deck. Fix the order by ascending box, then ascending creation time, then ID. Show each card exactly once, including cards in box 5. Never reinsert missed cards during a session.
2. Calculate transitions on the server. **Got it** advances one box up to 5. **Missed it** resets to 1. Persist immediately, including assessments that leave the box unchanged.
3. Only after confirmed persistence, count the answer and advance or finish. Keep order, position, answer visibility and scores in React state. Refresh or exit discards temporary progress. Saved box changes survive.
4. Show total studied, correct, incorrect and accuracy rounded to the nearest whole percent (100 × correct / total studied). **Study Again** resets scores and loads a fresh session from persisted boxes. **Back to Deck** opens the deck detail page.

### Validation and failures

- Trim surrounding whitespace on client and server. Reject empty and whitespace-only values. Require a name of 1–80 characters and front and back of 1–200 characters each. Allow duplicate names and cards. Display inline validation errors.
- Disable relevant controls while requests are pending to prevent double submissions. Show clear errors and preserve form inputs on failed creation. Allow manual retries for confirmed failures. Keep the current card and revealed answer on confirmed assessment failure, with score and position unchanged.
- Condition each assessment update on the expected current box. Reload persisted data on a conflict or uncertain outcome. Never blindly repeat an assessment. If success cannot be established, discard temporary progress and offer a fresh start without awarding credit.
- Expected-box checks cannot guarantee exactly-once processing or detect every concurrent modification. A box may stay the same or change and return to its original value.

### Data and architecture

Next.js App Router, TypeScript, Tailwind CSS, Supabase Postgres, Vitest, npm and Vercel. Use Server Components for initial reads and Server Actions for mutations. All database access goes through a server-only Supabase client. Read secrets only from process.env. Keep SUPABASE_SECRET_KEY server-only. Never print or commit environment files.

Enable Row Level Security on both tables. Create no public access policies.

| Table | Column | Type and constraints |
| --- | --- | --- |
| decks | id | UUID primary key default gen_random_uuid() |
| decks | name | TEXT NOT NULL, length 1–80 |
| decks | created_at | TIMESTAMPTZ default now() |
| cards | id | UUID primary key default gen_random_uuid() |
| cards | deck_id | UUID NOT NULL references decks(id) ON DELETE CASCADE |
| cards | front | TEXT NOT NULL, length 1–200 |
| cards | back | TEXT NOT NULL, length 1–200 |
| cards | box | INTEGER NOT NULL default 1, range 1–5 |
| cards | created_at | TIMESTAMPTZ default now() |

### Visual direction

Use the frontend-design skill during the UI implementation ticket. Build a calm, responsive mobile-friendly layout with a warm off-white background, one strong accent colour, readable typography and a large flashcard with a simple flip or reveal. Make grading actions clearly distinguishable. Provide accessible controls, form labels, errors and visible focus states. Avoid elaborate animation and extra component libraries.

## Testing Decisions

Use Vitest. The repository has no existing test suite or application modules to follow. Test observable results at two public boundaries. Assert returned values, saved changes and visible progress without depending on private helpers, React internals or the sequence of database client calls.

1. **Pure TypeScript business logic.** Run validation, Leitner rules, session ordering, progression and scoring without a database or UI.
   - Check empty and whitespace-only fields, trimming, valid single characters, deck names of 80 and 81 characters, and both card fields at 200 and 201 characters.
   - Exercise both grades in every box, including a miss in box 1 and a success in box 5.
   - Verify ordering across boxes, creation times and tied timestamps. Confirm that the starting order stays fixed, every card appears once and a miss never extends the round.
   - Verify totals, correct and incorrect counts, whole-percent rounding (two of three gives 67%), and a fresh score on restart.
2. **Application operations.** Exercise deck creation, card creation and assessment through their public operations. Mock database dependencies where appropriate. Automated unit tests must run without live Supabase credentials.
   - Verify server validation, intentional duplicates, pending double submissions, successful writes, confirmed failures and manual retries.
   - Verify that a pending or failed assessment never increments either count, advances the session or triggers completion. A confirmed success counts once, even when the box stays unchanged.
   - Simulate a stale expected box and an uncertain write. Check that the app reloads persisted data, avoids blind retries and offers a fresh start if success remains unknown.

Write tests before implementing logic. Never delete or weaken tests to make them pass. Prioritize these six mandatory automated assignment tests before additional coverage.

### Mandatory assignment tests

1. A card in box 2 answered correctly moves to box 3.
2. A card in box 5 answered correctly stays in box 5.
3. A card in box 4 answered incorrectly returns to box 1.
4. Given cards in boxes 3, 1, and 2, the box-1 card is selected first.
5. A card with an empty front is rejected with "Front is required".
6. A card with a 201-character back is rejected.

### Verification

Run npm test, npm run lint and npm run build. Use a manual browser smoke test with the actual Supabase database for the full journey. Create a deck, check the empty state and inline validation, add cards, study both grades, check saved boxes after refresh, complete a round, verify results, study again and return to the deck. Check failure handling, mobile layout and keyboard focus. Obtain approval before adding any testing framework or npm package.

## Out of Scope

- Login, accounts, anonymous identities, browser-specific ownership, private decks and sharing between users.
- Editing or deleting decks or cards, images, rich text and import/export.
- AI, paid APIs, typed answers, automatic grading and multiple choice.
- Due dates, time-based scheduling, reminders and in-session repeats.
- Statistics pages, charts, streaks, persistent scores, study history, saved sessions and resume.
- Redis, extra idempotency tables, offline support and automatic retries.

## Further Notes

The MVP scope was approved and frozen on 2026-12-13 for a two-hour assignment. Work one ticket at a time. Present a plan and wait for approval before coding. Keep files under roughly 200 lines. Commit, merge, push or deploy only with explicit approval.
