# Quick Task 260322-vz3: my front end is hitting this endpoint every few seconds in the build resume tab

**Executed:** 2026-03-23
**Commit:** (pending)

## Summary

Fixed the useEffect in `CoverLetterStep.tsx` that was causing repeated `onDraftChange` calls.

## Changes Made

### client/src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx

1. Added `useRef` to imports
2. Added a `prevContentRef` to track previous values of `templateName`, `category`, and `content`
3. Modified the useEffect to compare current values against previous values before calling `onDraftChange`

## Root Cause

The `useEffect` was calling `onDraftChange` on every render because:
- `useWatch` returns new object references on each render even if values haven't changed
- This triggered the effect, which called `onDraftChange`, which dispatched to Redux
- Redux state update caused re-render, and the cycle repeated

## Fix

Added a check that only calls `onDraftChange` when at least one of `templateName`, `category`, or `content` has actually changed from the previous render.

## Verification

Build passes without new errors. The remaining TypeScript errors are pre-existing issues unrelated to this fix.
