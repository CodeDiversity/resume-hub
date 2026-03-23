# Quick Task 260323: Fix inefficient auto-save debounce effect

**Completed:** 2026-03-23

## Task
Fix inefficient auto-save debounce effect that runs every 2 seconds in build resume flow.

## Root Causes Found

**1. Cleanup cleared timeout even when not dirty**
The cleanup function was clearing the timeout on every effect re-run, regardless of whether styling was actually dirty.

**2. saveDraft in dependency array caused effect churn**
`saveDraft` was NOT wrapped in `useCallback`, so its reference changed on every render. It was in the effect's dependency array, causing the effect to re-run on every component re-render, clearing and resetting the timeout.

## Fixes Applied

**Fix 1:** Added `isDirty &&` guard to cleanup function:
```javascript
return () => {
  if (isDirty && stylingSaveTimeoutRef.current) {
    clearTimeout(stylingSaveTimeoutRef.current);
  }
};
```

**Fix 2:** Used a ref to hold `saveDraft` and removed it from dependency arrays:
```javascript
const saveDraftRef = useRef(saveDraft);
useEffect(() => {
  saveDraftRef.current = saveDraft;
});

// In timeout callbacks:
saveDraftRef.current();
```

Removed `saveDraft` from both the styling and sections auto-save effect dependency arrays.

## Verification
- All 25 BuildResumeWorkflow tests pass
- ESLint passes with no errors

## Files Modified
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`
