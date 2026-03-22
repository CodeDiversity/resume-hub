# Quick Task 260322-pwl: Fix kanban application click not prefilling job info

**Status:** Complete
**Date:** 2026-03-22

## Summary

Fixed ApplicationForm so that clicking an application card in the kanban view properly pre-fills all dropdown fields (job, resume, cover letter, stage).

## Root Cause

MUI `Select` components were using `defaultValue` which only applies at component mount. When `reset()` was called to populate the form with the application's data, the Selects never re-rendered with the selected value — they stayed blank.

## Fix

Made all Select components controlled by:
1. Added `watch` from `react-hook-form`
2. Created watched values: `watchedJobId`, `watchedResumeId`, `watchedCoverLetterId`, `watchedStage`
3. Added `value={watchedXxx}` prop to each Select

Now when `reset()` updates form state, the Selects re-render with the correct selected value.

## Files Modified

- `client/src/features/applications/components/ApplicationForm.tsx` — +10 lines

## Commit

`092ea7d0` — fix(applications): make Selects controlled to fix dropdown prefilling
