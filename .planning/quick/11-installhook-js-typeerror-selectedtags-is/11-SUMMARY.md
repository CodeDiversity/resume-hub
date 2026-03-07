---
phase: quick
plan: 11
subsystem: client
tags: [bugfix, build-resume, bullet-form, runtime-safety]
dependency_graph:
  requires: []
  provides: [safe-tag-normalization, stable-add-bullet-dialog]
  affects: [build-resume-bullet-creation]
tech_stack:
  added: []
  patterns: [defensive-input-normalization]
key_files:
  created: []
  modified:
    - client/src/features/bullets/components/BulletForm.tsx
    - client/src/features/bullets/components/__tests__/BulletForm.test.tsx
decisions:
  - Normalize `initialTags` and internal tag state defensively to string arrays before iteration and updates
  - Treat non-array runtime tag input (e.g. string) as recoverable by coercing to a single-item array
metrics:
  completed_date: "2026-03-05"
---

# Quick Task 11: Fix `selectedTags is not iterable` Crash

## Overview

Fixed the Build Resume Add Bullet crash where `BulletForm` threw `TypeError: selectedTags is not iterable` when opening from the flow.

## What Was Done

1. Added `normalizeTags` helper in `BulletForm` to safely coerce unknown tag inputs into `string[]`.
2. Applied normalization in:
   - `selectedTagIds` memo computation
   - form reset effect (`setSelectedTags`)
   - tag toggle and custom tag add handlers
3. Added regression test that passes malformed runtime `initialTags` (string) and verifies the form remains functional.

## Verification

- `npm run test:run --prefix client -- BulletForm.test.tsx`
- `npm run lint:ci`
- `npm run test:ci`
