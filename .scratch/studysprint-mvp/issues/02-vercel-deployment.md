# 02: Early Vercel deployment

Status: ready-for-agent
Implementation status: Deployed, verification partial
Blocked by: 01
User stories: 1, 2, 3, 4

## Objective

Verify the shared deck workflow on Vercel as soon as Ticket 01 works. Stories here are deployment checks.

## Scope and implementation tasks

- Verify the production build and, with explicit deployment approval, connect the repository to Vercel. Set master as the production branch and enable automatic redeployment on subsequent approved pushes to master.
- The owner manually configures environment variables in Vercel. Verify server-side Supabase connectivity without exposing secrets.
- Deploy the first working slice only with approval. No later feature ticket gates deployment.

## Acceptance criteria

- [x] A working deployment URL opens the shared homepage without login.
- [ ] Deck creation, validation, duplicate names, ordering, counts and refresh work against Supabase.
- [ ] Secrets remain server-only and logs show no application errors.
- [x] Vercel tracks master for automatic production redeployments. Verify the next approved push when available without making a test push.

## Required tests

- Run the existing Vitest suite, lint and production build.
- Smoke-test the deployed homepage, invalid and valid names, deliberate duplicates and persistence after refresh. Inspect deployment logs, browser-visible assets and the production branch configuration.

## Delivery constraints

Follow the frozen StudySprint MVP specification and its exclusions. Work one ticket at a time with an approved plan before coding. Obtain approval for packages, Git changes to history, pushes and deployments. Run npm test, npm run lint and npm run build.

## Implementation Notes

The public [Vercel deployment](https://studysprint-umar-hussain-live-demo.vercel.app/) serves the Next.js application. `app/page.tsx` reads decks through `lib/server/supabase.ts`. Deployment configuration lives outside the application source. Git confirms `5d6e019` merged Ticket 03 and is on `master`.

## Significant Technical Decisions

Production follows `master`. The deployed application uses the same server-side data path as local builds. The owner’s evidence concerns a later merge and does not establish the date or contents of the first deployment.

## Verification Results

**Owner-supplied history.** The public application was operational and retrieved existing Supabase decks. The owner verified automatic production redeployment in the Vercel dashboard. Commit `5d6e019` on `master` triggered a production deployment with **Ready** status.

**Independent review.** A public GET returned HTTP 200 without signing in and contained “Create deck” and “Shared decks”. `tests/operations.test.ts` and `tests/supabase.test.ts` exercise deck behaviour locally. Ticket 05’s local build and smoke checks do not establish production write behaviour.

## Known Limitations

The homepage response does not identify the currently deployed commit. Production validation, valid and duplicate creation, ordering, counts, refresh persistence, browser asset inspection and runtime log review remain open.

## Acceptance Criteria Status

2/4 verified. Public access and automatic production redeployment have evidence. The production workflow and secrets/log checks remain open.
