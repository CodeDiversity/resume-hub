---
type: quick
quick: true
title: Fix JD Keyword Analysis 500 on /parser/analyze
completed: 2026-03-06
commits:
  - 4e178e24
---

# Quick Task 16 Summary

## Outcome

Fixed the `/parser/analyze` backend route so JD Keyword Analysis no longer calls the parser with the wrong argument shape.

## What Changed

- Added `ParserService.analyzeSavedJobDescription(jobId, userId)` to load the saved job, profile records, and bullet library before invoking the parser.
- Updated `ParserController` to delegate to the new saved-job analysis method instead of the stale `analyzeJobDescription(jobId, userId)` call.
- Added `server/src/parser/parser.controller.spec.ts` to lock the controller delegation path.

## Verification

- `npm test --prefix server -- --runInBand server/src/parser/parser.controller.spec.ts`
- `npm run lint:ci`
- `npm run test:ci`

## Self-Check: PASSED
