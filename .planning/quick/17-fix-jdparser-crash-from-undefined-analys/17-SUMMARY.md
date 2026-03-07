---
type: quick
quick: true
title: Fix JDParser crash from undefined analysis fields
completed: 2026-03-06
commits:
  - 445697f6
---

# Quick Task 17 Summary

## Outcome

Fixed the legacy JD parser page so it no longer crashes when the backend returns the enriched Phase 48 analysis payload.

## What Changed

- Added a compatibility mapper in `client/src/services/parser.ts` that derives legacy parser-page fields from the current backend analysis response.
- Hardened `JDParser` and `KeywordAnalysisDisplay` with safe defaults for optional arrays and scores.
- Added regression coverage for the compatibility mapping and the no-crash render path.

## Verification

- `npm run test:run --prefix client -- JDParser parser`
- `npm run lint:ci`
- `npm run test:ci`

## Self-Check: PASSED
