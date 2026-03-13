# Architecture: Profile UX Refresh

**Date:** 2026-03-12
**Milestone:** v3.7 Profile UX Refresh

## Core Approach
Keep `ProfilePage.tsx` as the page-level orchestrator for data loading, save flow, snackbar dispatch, and unsaved-change protection, but extract the visual layout into a small set of presentational profile components. This improves scanability and testability without introducing form libraries, global state, or new dependencies for a single-page edit flow.

## Integration Points
- **Profile data service:** Continue using `getProfile()` and `updateProfile()` from `client/src/services/profile`. No API or schema changes are needed because the milestone is presentation-focused.
- **Snackbar feedback:** Preserve `showSnackbar` dispatch from `client/src/features/ui/uiSlice` so save success/error behavior remains consistent with the rest of the app.
- **Routing + navigation blocking:** Keep the current before-unload and in-app anchor interception logic in the page container. This behavior is coupled to route transitions, not visual subcomponents.
- **MUI design system:** Stay inside existing MUI primitives (`Card`, `Stack`, `Box`, `Typography`, `TextField`, `Alert`, `Dialog`) rather than adding a design dependency or styling framework.

## Suggested Component Boundaries
- `client/src/pages/ProfilePage.tsx`
  Owns fetch/save state, `formState`, validation, dirty checking, dialog state, and page-level conditional rendering.
- `client/src/pages/profile/ProfileHeader.tsx`
  Renders title, edit action, save state indicator, and any top-level completion/saved messaging.
- `client/src/pages/profile/ProfileSummary.tsx`
  Read-only presentation for grouped profile sections such as identity, contact, location, and links. This is where the visual hierarchy refresh should live.
- `client/src/pages/profile/ProfileForm.tsx`
  Edit-mode form layout only. Receives values, errors, touched flags, and field callbacks from the page container.
- `client/src/pages/profile/ProfileSection.tsx`
  Lightweight reusable wrapper for section headings, helper copy, and responsive spacing. Keep this thin; it should be a layout primitive, not a smart component.

## State Management Guidance
- Do **not** introduce React Hook Form, Formik, or additional Redux state. The existing local state is sufficient for this page size.
- Keep URL normalization and payload building in page-local utilities unless multiple pages start sharing the logic.
- Replace `JSON.stringify` dirty detection only if it becomes limiting during refactor. For the current flat form shape, it is acceptable and low-risk.

## Test Impact
- Update `client/src/pages/__tests__/ProfilePage.test.tsx` to target refreshed headings/section labels without losing current behavior coverage.
- Preserve existing behavioral tests for:
  - loading skeleton
  - load/retry error states
  - read-only default mode
  - URL validation + normalization
  - save success messaging/snackbar
  - dirty cancel confirmation
  - blocked in-app navigation with discard flow
  - allowed hash navigation
  - `beforeunload` protection
- Add or adjust assertions around responsive grouping and clearer affordances only where they are reflected in accessible text, roles, or labels. Avoid brittle tests that lock in MUI structure.

## Main Risks
- **Refactor regression:** Splitting the file can accidentally break dirty-state handling or discard navigation because those flows currently live beside the JSX they control.
- **Test brittleness:** The current test file likely depends on exact button names and visible strings; a visual refresh can break tests even when behavior is correct.
- **Layout-only overreach:** It is easy to turn a UX refresh into a schema or workflow redesign. Keep field set and save contract unchanged.
- **Mobile regressions:** The current city/state row is desktop-friendly but narrow on small screens. Responsive grouping should be validated explicitly during implementation.

## Recommended Build Order
1. Extract pure helpers and presentational sections from `client/src/pages/ProfilePage.tsx` without changing behavior.
2. Refresh the read-only view first so visual hierarchy improves while edit behavior stays stable.
3. Refactor the edit form into grouped responsive sections, keeping existing validation and save handlers wired from the page container.
4. Tune top-level affordances for edit/save/cancel/incomplete-state messaging.
5. Update and stabilize `client/src/pages/__tests__/ProfilePage.test.tsx` against the new accessible labels and headings.
6. Run `npm run lint:ci` and `npm run test:ci` from the repo root before closing the milestone work.

## Likely Files Involved During Implementation
- `client/src/pages/ProfilePage.tsx`
- `client/src/pages/__tests__/ProfilePage.test.tsx`
- `client/src/pages/profile/ProfileHeader.tsx`
- `client/src/pages/profile/ProfileSummary.tsx`
- `client/src/pages/profile/ProfileForm.tsx`
- `client/src/pages/profile/ProfileSection.tsx`
