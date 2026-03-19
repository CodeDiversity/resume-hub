---
phase: 106-legal-pages
plan: 01
subsystem: ui
tags: [react, mui, vitest, legal-pages, routing]
requires: []
provides:
  - Public `/privacy` and `/terms` routes under `PublicLayout`
  - Shared accordion-based legal page layout with dedicated content modules
  - Regression coverage for public legal route reachability and layout rendering
affects: [footer-links, public-layout, legal-compliance]
tech-stack:
  added: []
  patterns: [feature-scoped static content modules, shared MUI legal page shell, route-level public access regression tests]
key-files:
  created:
    - client/src/features/legal/content/privacyPolicyContent.ts
    - client/src/features/legal/content/termsOfServiceContent.ts
    - client/src/features/legal/components/LegalPageLayout.tsx
    - client/src/features/legal/pages/PrivacyPolicyPage.tsx
    - client/src/features/legal/pages/TermsOfServicePage.tsx
    - client/src/features/legal/__tests__/LegalPageLayout.test.tsx
    - client/src/pages/__tests__/LegalRoutes.test.tsx
  modified:
    - client/src/routes.tsx
key-decisions:
  - "Kept legal pages public by registering `/privacy` and `/terms` only inside the `PublicLayout` route tree."
  - "Used a generic content-driven `LegalPageLayout` so page components stay thin and legal copy remains outside JSX."
  - "Defaulted the legal-page return affordance to `/login` to avoid auth-state coupling while preserving a clear public navigation path."
patterns-established:
  - "Structured legal content modules can drive repeated accordion layouts without duplicating page markup."
  - "Public access requirements are verified with route-tree assertions, not only rendered snapshots."
requirements-completed: [LEG-01, LEG-02, LEG-04]
duration: 4 min
completed: 2026-03-18
---

# Phase 106 Plan 01: Public Legal Pages Summary

**Public privacy and terms pages with shared accordion presentation, real product-specific copy, and anonymous route coverage**

## Performance

- **Duration:** 4 min
- **Started:** 2026-03-18T20:50:00Z
- **Completed:** 2026-03-18T20:53:51Z
- **Tasks:** 3
- **Files modified:** 8

## Accomplishments

- Added dedicated privacy-policy and terms-of-service content modules with reusable section metadata.
- Built a shared `LegalPageLayout` that matches the product's public visual style and renders legal sections as accordions.
- Registered `/privacy` and `/terms` as public routes and added regression tests for route reachability and layout behavior.

## Task Commits

Each task was committed atomically:

1. **Task 1: Create structured legal content modules and shared page layout** - `eb856e10` (feat)
2. **Task 2: Add privacy and terms page components plus public routes** - `3e78b0e8` (feat)
3. **Task 3: Add route and layout regression tests for public legal access** - `89ae6eb2` (test)

**Plan metadata:** pending

## Files Created/Modified

- `client/src/features/legal/content/privacyPolicyContent.ts` - Product-specific privacy policy data and shared legal content types.
- `client/src/features/legal/content/termsOfServiceContent.ts` - Product-specific terms-of-service data using the shared content contract.
- `client/src/features/legal/components/LegalPageLayout.tsx` - Shared legal page shell with hero header, return navigation, and accordions.
- `client/src/features/legal/pages/PrivacyPolicyPage.tsx` - Thin privacy page binding content into the shared layout.
- `client/src/features/legal/pages/TermsOfServicePage.tsx` - Thin terms page binding content into the shared layout.
- `client/src/routes.tsx` - Public route registration for `/privacy` and `/terms`.
- `client/src/features/legal/__tests__/LegalPageLayout.test.tsx` - Shared layout coverage for navigation, metadata, and accordion behavior.
- `client/src/pages/__tests__/LegalRoutes.test.tsx` - Public legal route coverage and route-tree assertions.

## Decisions Made

- Used content modules rather than inline page copy so future legal updates stay isolated from route components.
- Rendered legal sections with accordions to keep long-form policy text scannable while maintaining one shared layout.
- Verified public access structurally by asserting the legal paths exist only in the public route group.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Added verification tests before the planned testing task**
- **Found during:** Task 1 and Task 2
- **Issue:** The plan's verification commands referenced `LegalPageLayout.test.tsx` and `LegalRoutes.test.tsx` before those files existed, which blocked task-level verification.
- **Fix:** Created the minimum targeted tests during the implementation tasks, then expanded them in Task 3 to meet the full regression scope.
- **Files modified:** `client/src/features/legal/__tests__/LegalPageLayout.test.tsx`, `client/src/pages/__tests__/LegalRoutes.test.tsx`
- **Verification:** `cd client && npm run test:run -- LegalPageLayout.test.tsx`, `cd client && npm run test:run -- LegalRoutes.test.tsx`, `cd client && npm run test:run -- Legal`
- **Committed in:** `eb856e10`, `3e78b0e8`, `89ae6eb2`

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** The deviation only filled a verification gap so each task could still be validated and committed atomically.

## Issues Encountered

- Root `npm run lint:ci` completed without errors but surfaced five pre-existing React Compiler warnings in unrelated form components. They were documented in `deferred-items.md` and left out of scope.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Phase 106-02 can build footer links against the now-stable public legal routes and shared legal page presentation.
- No blockers were introduced by this plan.

## Self-Check: PASSED

- Verified summary and all legal feature files exist on disk.
- Verified task commits `eb856e10`, `3e78b0e8`, and `89ae6eb2` resolve as commits in the repository.
