---
phase: quick
plan: 23
subsystem: resume-builder
tags: [resume-builder, skills, auto-checkmark, UX]
dependency_graph:
  requires: []
  provides:
    - "Auto-check matching skills when job is selected"
    - "Select All buttons per skill category"
  affects:
    - "BuildResumeWorkflow.tsx"
    - "SelectSkillsStep.tsx"
tech_stack:
  added:
    - "useEffect for jobId change detection"
    - "analyzeJobMatch clientMatcher integration"
    - "Select All button per category"
  patterns:
    - "useRef for tracking previous jobId to avoid re-running"
    - "useMemo for category stats calculation"
key_files:
  created: []
  modified:
    - "client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx"
    - "client/src/features/resumes/components/build-resume/steps/SelectSkillsStep.tsx"
decisions:
  - "Used useRef to track previous jobId to prevent re-running effect on every render"
  - "Button shows 'Select All (N)' or 'All Selected' based on current selection state"
  - "Select All toggles: if none selected, select all; if some selected, complete selection; if all selected, deselect all"
metrics:
  duration_minutes: 15
  completed_date: "2026-03-08"
---

# Quick Task 23: Auto-checkmark Matching Skills and Select All Buttons

## Summary

Added two productivity features to the build resume workflow:
1. Auto-check matching skills when a job is selected
2. Select All buttons for each skill category

## Tasks Completed

### Task 1: Auto-check matching skills when job is selected

**Implementation:**
- Imported `analyzeJobMatch` from clientMatcher utility
- Added `useEffect` that watches `draft.metadata.jobId` and `skills`
- Uses `useRef` to track previous jobId to prevent re-running on every render
- When jobId changes from null/undefined to a valid job:
  - Gets the selected job from jobs array
  - Calls `analyzeJobMatch` with empty selections to get matching keywords
  - Extracts skill IDs from user's skills that match job keywords by canonicalId
  - Auto-selects matching skill IDs while preserving existing selections

### Task 2: Add Select All buttons for each skill category

**Implementation:**
- Added `Select All` / `All Selected` button next to each category header (TECHNICAL, TOOL, SOFT)
- Uses MUI Button component with `size="small"` and `variant="text"`
- Button label dynamically shows:
  - `Select All (N)` where N is remaining skills to select
  - `All Selected` when all skills in category are already selected
- Uses `useMemo` to compute per-category selected counts for button labels
- Toggle behavior: select remaining → deselect all in category

## Verification

- **Lint:** Passes with no errors
- **Build:** Pre-existing TypeScript errors in unrelated files (not caused by this change)

## Deviations from Plan

None - plan executed exactly as written.

## Self-Check: PASSED

- [x] Files modified exist: BuildResumeWorkflow.tsx, SelectSkillsStep.tsx
- [x] Commit exists: fefdee85
- [x] Lint passes
