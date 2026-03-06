---
type: quick
quick: true
title: Fix JD Keyword Analysis 500 on /parser/analyze
---

# Quick Plan 16

## Task 1: Restore the `/parser/analyze` server call path
- Files: `server/src/parser/parser.controller.ts`, `server/src/parser/parser.service.ts`
- Action: Replace the stale controller-to-service call with a supported async path that loads the saved job, user profile, and bullet library before running parser analysis.
- Verify: `npm test --prefix server -- --runInBand server/src/parser/parser.controller.spec.ts`
- Done: The controller no longer calls the parser with the wrong argument shape, and the endpoint can analyze a saved job by ID again.

## Task 2: Add regression coverage for the route and rerun repo validation
- Files: `server/src/parser/parser.controller.spec.ts`
- Action: Add controller coverage that proves `/parser/analyze` delegates using `jobId` and authenticated `userId`, then run the repo-mandated lint and test commands.
- Verify: `npm run lint:ci`, `npm run test:ci`
- Done: The stale signature regression is covered and root validation passes.
