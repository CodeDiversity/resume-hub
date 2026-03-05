---
phase: quick
plan: 12
subsystem: client
tags: [bugfix, bullet-form, work-history, react-warning]
dependency_graph:
  requires: []
  provides: [safe-chip-key-handling, onboarding-work-history-link-persistence]
  affects: [bullet-create-work-history-linking, onboarding-bullet-creation]
tech_stack:
  added: []
  patterns: [key-extraction-from-spread-props]
key_files:
  created: []
  modified:
    - client/src/features/bullets/components/BulletForm.tsx
    - client/src/features/bullets/components/__tests__/BulletForm.test.tsx
    - client/src/components/onboarding/AddBulletStep.tsx
    - client/src/components/onboarding/__tests__/AddBulletStep.test.tsx
decisions:
  - Extracted `key` from MUI `getTagProps` and passed it directly to `Chip` to satisfy React key handling rules
  - Added regression coverage using edit-mode linked work history rendering to validate warning-free tag chip rendering
  - Fixed onboarding `AddBulletStep` to actually persist selected work-history associations by calling `linkBullet` after create
  - Refactored BulletForm work-history sync effects so create-mode user selections are not reset by edit-mode synchronization logic
metrics:
  completed_date: "2026-03-05"
---

# Quick Task 12: Fix Bullet Work History Linking Regressions

## Overview

Fixed two issues in bullet work-history linking flows:
1) React warning where a props object containing `key` was spread into `Chip` JSX.
2) Onboarding bullet creation path not persisting selected work-history associations.

## What Was Done

1. Updated `BulletForm` work-history `Autocomplete` `renderTags` to destructure `key` from `getTagProps({ index })` and pass it explicitly on `Chip`.
2. Kept all other chip props spread safely via `chipProps`.
3. Added a regression test that renders a bullet with linked work history and verifies the key-prop spread warning is not emitted.
4. Updated onboarding `AddBulletStep` to link created bullets to all selected work-history IDs via `linkBullet`.
5. Added onboarding regression tests verifying association persistence and link-failure handling.
6. Fixed a deeper `useEffect` bug in `BulletForm` where create-mode selected work-history chips could be cleared before submit.

## Verification

- `npm run test:run --prefix client -- BulletForm.test.tsx`
- `npm run lint:ci`
- `npm run test:ci`
