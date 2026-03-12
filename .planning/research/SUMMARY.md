# Research Summary: v3.7 Profile UX Refresh

**Date:** 2026-03-12
**Milestone:** v3.7 Profile UX Refresh

## The Core Strategy
Refresh the existing profile page inside the current React 19 + MUI 7 stack by improving visual hierarchy, section grouping, responsive layout, and action clarity while preserving the working fetch/save, validation, and unsaved-change protection already covered by tests.

## Key Findings

### 1. Stack additions
- **No new core dependencies recommended:** The milestone fits the existing React, MUI, service, and test stack.
- **Lean on current theme + MUI primitives:** Use the semantic theme, responsive `sx`, `Divider`, `Chip` only where helpful, and existing feedback components instead of adding a parallel styling system or form library.

### 2. Feature table stakes
- Clear read-only profile sections for identity, contact, location, and professional links.
- Edit mode grouped with the same information architecture as read-only mode.
- Mobile-safe layout, especially for the current `City` / `State` row and action area.
- Stronger primary/secondary action hierarchy for `Edit`, `Save`, and `Cancel`.
- Clearer incomplete-profile cues and save/status feedback without inventing new backend concepts.

### 3. Architecture and integration
- Keep [`ProfilePage.tsx`](/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/pages/ProfilePage.tsx) as the page-level controller for loading, saving, validation, dirty tracking, and navigation guards.
- If the page is split, only extract thin presentational components for header, sections, summary, and form layout.
- Preserve existing service contracts, snackbar usage, URL normalization behavior, and discard-protection logic.

### 4. Watch out for
- A polish pass that hides `Edit`, `Save`, or `Cancel` behind subtler styling.
- Section grouping that looks organized in a mock but becomes harder to scan in real use.
- Desktop-first layouts that break narrow screens.
- Accessibility regressions from custom styling that weakens contrast, focus states, or heading structure.
- Read-only improvements that do not carry through to edit mode, creating a mismatched experience.

## Recommended Build Order
1. Refresh layout and hierarchy for the read-only experience using stable section structure.
2. Apply the same structure to edit mode with clearer action placement and feedback.
3. Harden mobile behavior, accessibility, and regression coverage.
