---
phase: 106-legal-pages
plan: 02
subsystem: ui
tags: [react, mui, vitest, legal-pages, layout]
requires:
  - phase: 106-01
    provides: Public `/privacy` and `/terms` routes under `PublicLayout`
provides:
  - Shared `LegalFooter` component for both public and authenticated shells
  - Footer-integrated `PublicLayout` and `MainLayout` shells that preserve public legal access
  - Regression coverage for footer links across both shells and protected-route behavior
affects: [public-layout, main-layout, footer-links, legal-compliance]
tech-stack:
  added: []
  patterns: [shared shell footer composition, route-aware footer link regression tests]
key-files:
  created:
    - client/src/features/legal/components/LegalFooter.tsx
    - client/src/features/legal/__tests__/LegalFooter.test.tsx
  modified:
    - client/src/layouts/PublicLayout.tsx
    - client/src/layouts/MainLayout.tsx
    - client/src/pages/__tests__/LegalRoutes.test.tsx
key-decisions:
  - "Implemented legal navigation once in `LegalFooter` and reused it from both shells to avoid duplicated link markup."
  - "Kept `ProtectedRoute` as the outer wrapper in `MainLayout` so auth redirects still happen before any protected shell content renders."
  - "Validated shell behavior directly in tests with minimal route trees rather than relying on heavier page components."
patterns-established:
  - "Cross-shell legal navigation should be composed from shared layout primitives instead of repeated page-level markup."
  - "Protected layout regressions can be tested cheaply with layout-scoped route fixtures and preloaded auth state."
requirements-completed: [LEG-03, LEG-04]
duration: 3 min
completed: 2026-03-18
---

# Phase 106 Plan 02: Shared Legal Footer Summary

**Shared legal footer links in both app shells with protected-layout preservation and shell-level regression coverage**

## Performance

- **Duration:** 3 min
- **Started:** 2026-03-18T20:58:30Z
- **Completed:** 2026-03-18T21:01:35Z
- **Tasks:** 3
- **Files modified:** 5

## Accomplishments

- Built a reusable `LegalFooter` with router-aware Privacy Policy and Terms of Service links styled to match the app's raised navigation surfaces.
- Refactored both `PublicLayout` and `MainLayout` into full-height shells that anchor the shared footer without changing the outer auth guard.
- Added regression coverage proving the footer appears in both shells, legal routes remain public, and protected redirects still work when auth is missing.

## Task Commits

Each task was committed atomically:

1. **Task 1: Build a reusable legal footer component** - `8ea5d52e` (feat)
2. **Task 2: Compose the footer into both layout shells without breaking auth behavior** - `e71d3f04` (feat)
3. **Task 3: Add footer-focused regression tests** - `3f75ec81` (test)

**Plan metadata:** pending

## Files Created/Modified

- `client/src/features/legal/components/LegalFooter.tsx` - Shared footer component and the only source of legal footer link markup.
- `client/src/features/legal/__tests__/LegalFooter.test.tsx` - Component coverage for footer landmark, link targets, and text-link presentation.
- `client/src/layouts/PublicLayout.tsx` - Public shell composition that renders page content above the shared legal footer.
- `client/src/layouts/MainLayout.tsx` - Protected shell composition that preserves `ProtectedRoute` while rendering the shared footer below content.
- `client/src/pages/__tests__/LegalRoutes.test.tsx` - Shell-level regression coverage for public footer visibility, authenticated rendering, and redirect preservation.

## Decisions Made

- Centralized legal footer navigation in one component so future footer copy or route changes update both shells together.
- Used column-flex shells with `minHeight: 100vh` so the footer stays visually anchored without adding page-specific layout code.
- Tested `MainLayout` and `PublicLayout` directly with small route fixtures to isolate footer and auth behavior from unrelated page complexity.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- The Task 2 verification command (`npm run test:run -- "LegalFooter|LegalRoutes"`) uses a Vitest filename filter that matches no files in this repository, so it exited successfully without executing tests. Task 3's `npm run test:run -- Legal` and the final root CI run provided the effective verification.
- Root `npm run lint:ci` completed without errors but reported five pre-existing React Compiler warnings in unrelated form components. They were out of scope for this plan.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Phase 106 now satisfies the remaining legal footer requirement and leaves the public legal destinations reachable from anywhere in the app.
- No new blockers were introduced for subsequent work.

## Self-Check: PASSED

- Verified `.planning/phases/106-legal-pages/106-02-SUMMARY.md` exists on disk.
- Verified task commits `8ea5d52e`, `e71d3f04`, and `3f75ec81` resolve as commits in the repository.
