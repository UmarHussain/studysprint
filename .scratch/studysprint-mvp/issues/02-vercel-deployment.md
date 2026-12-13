# 02: Early Vercel deployment

Status: ready-for-agent
Implementation status: Not started
Blocked by: 01
User stories: 1, 2, 3, 4

## Objective

Verify the shared deck workflow on Vercel as soon as Ticket 01 works. Stories here are deployment checks.

## Scope and implementation tasks

- Verify the production build and, with explicit deployment approval, connect the repository to Vercel. Set master as the production branch and enable automatic redeployment on subsequent approved pushes to master.
- The owner manually configures environment variables in Vercel. Verify server-side Supabase connectivity without exposing secrets.
- Deploy the first working slice only with approval. No later feature ticket gates deployment.

## Acceptance criteria

- [ ] A working deployment URL opens the shared homepage without login.
- [ ] Deck creation, validation, duplicate names, ordering, counts and refresh work against Supabase.
- [ ] Secrets remain server-only and logs show no application errors.
- [ ] Vercel tracks master for automatic production redeployments. Verify the next approved push when available without making a test push.

## Required tests

- Run the existing Vitest suite, lint and production build.
- Smoke-test the deployed homepage, invalid and valid names, deliberate duplicates and persistence after refresh. Inspect deployment logs, browser-visible assets and the production branch configuration.

## Delivery constraints

Follow the frozen StudySprint MVP specification and its exclusions. Work one ticket at a time with an approved plan before coding. Obtain approval for packages, Git changes to history, pushes and deployments. Run npm test, npm run lint and npm run build.
