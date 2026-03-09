# Quick Task 25: Fix InterviewType not defined error

**Date:** 2026-03-09
**Status:** Completed

## Problem
`InterviewType` was exported as both a const object and a TypeScript type with the same name, causing "InterviewType is not defined" error when used in runtime code (e.g., `InterviewType.PHONE`).

## Solution
Renamed the const object from `InterviewType` to `InterviewTypes` (plural) to avoid the naming conflict.

## Files Modified

| File | Change |
|------|--------|
| `client/src/features/interviews/types.ts` | Renamed const from `InterviewType` to `InterviewTypes` |
| `client/src/features/interviews/components/InterviewCard.tsx` | Updated imports and references to use `InterviewTypes` for const, `InterviewType` for type |
| `client/src/features/interviews/components/InterviewForm.tsx` | Updated imports and references to use `InterviewTypes` for const, `InterviewType` for type |

## Verification
- TypeScript compiles without errors
- All ApplicationKanban tests pass (10/10)
