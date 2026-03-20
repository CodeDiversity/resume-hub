# Quick Task 28 Plan

## Goal

Fix the `WorkHistorySelector` test failures caused by stale setup after the component contract changed to accept `workHistory` via props.

## Tasks

1. Update `client/src/features/resumes/components/__tests__/WorkHistorySelector.test.tsx` to use an explicit `workHistory` fixture passed into the component.
2. Re-run the focused selector test to confirm the regression is fixed.
3. Run required repository validation from the root: `npm run lint:ci` and `npm run test:ci`.
