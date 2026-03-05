# Fix BulletForm Infinite Loop

## Objective
Fix the "Maximum update depth exceeded" error in `BulletForm.tsx`.

## Context
- `BulletForm.tsx` has a `useEffect` that initializes the form state when `bullet` changes or when the form opens.
- This effect depends on `initialTags`, which defaults to `[]` in the function signature, causing a new reference on every render.
- The effect calls `setSelectedWorkHistories(selected)`, which triggers a re-render.
- On re-render, `initialTags` is a new reference, causing the effect to run again.
- The effect also calls `onDirtyChange(false)`, which might trigger re-renders in the parent.

## Tasks
- [x] Define a stable `EMPTY_ARRAY` for default props.
- [x] Guard `setSelectedWorkHistories` call with an equality check.
- [x] Guard `setSelectedTags` call with an equality check.
- [x] Ensure `onDirtyChange` is handled safely.

## Verification
- [ ] Open the "Build Resume" page and check if adding/editing bullets works without infinite loops.
- [ ] Verify that work history selection is pre-populated correctly when editing a bullet.
