---
phase: 80-acceptance-and-global-save-ux
plan: 04
subsystem: AI Rewrite Flow
tags: [ai-rewrite, draft-marker, redux-state, bullet-overrides]
dependency_graph:
  requires:
    - AiRewriteDialog existing component
    - Redux builderSlice with bulletOverride actions
    - useResumeBuilderDraft hook
  provides:
    - Wired AI rewrite to Redux state (bulletOverrides)
    - Draft marker appears on bullets with local overrides
  affects:
    - BuildResumeWorkflow
    - WorkHistorySelector (draft marker display)
tech_stack:
  added:
    - setBulletOverride prop on AiRewriteDialog
    - editBulletOverride prop on AiRewriteDialog
  patterns:
    - Parent-child component Redux action wiring
    - Local draft state vs global saved state differentiation
key_files:
  created: []
  modified:
    - client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx
    - client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx
decisions:
  - Using optional props for setBulletOverride and editBulletOverride to maintain backward compatibility
metrics:
  duration: ~5 minutes
  completed_date: "2026-03-14"
---

# Phase 80 Plan 04: Wire AI Rewrite to Redux State Summary

## One-Liner
Wired AI rewrite flow to store local overrides in Redux state so Draft marker appears on bullets with uncommitted changes.

## Objective
Fix Test 6 (Draft Marker on Bullet Row) by wiring up the AI rewrite flow to store local overrides in Redux state. The Draft marker UI exists but bulletOverrides is never populated.

## Completed Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Add override action props to AiRewriteDialog | 3e46fd4f | AiRewriteDialog.tsx |
| 2 | Wire override actions in BuildResumeWorkflow | 070c90cb | BuildResumeWorkflow.tsx |

## Implementation Details

### Task 1: Add override action props to AiRewriteDialog
- Added `setBulletOverride?: (override: BulletOverride) => void` prop
- Added `editBulletOverride?: (bulletId: string, rewrittenText: string) => void` prop
- When AI rewrite is generated (`handleRewrite` succeeds), calls `setBulletOverride` with:
  - bulletId, originalText, rewrittenText (from result)
  - rationale (improvements joined)
  - source: 'ai-rewrite'
  - timestamp: Date.now()
- When user edits rewrite text, calls `editBulletOverride` to update Redux

### Task 2: Wire override actions in BuildResumeWorkflow
- Passes `setBulletOverride={actions.setBulletOverride}` to AiRewriteDialog
- Passes `editBulletOverride={actions.editBulletOverride}` to AiRewriteDialog
- Modified `handleAcceptAiRewrite` to clear override after successful global save via `actions.removeBulletOverride(aiRewriteBulletId)`
- `handleRevertAiRewrite` already clears override (was implemented)

## Flow
1. User generates AI rewrite → stored in bulletOverrides → Draft marker appears
2. User edits rewrite → bulletOverrides updated → Draft marker remains
3. User saves globally (success) → override cleared → Saved globally marker appears (via isAiOptimized)
4. User reverts → override cleared → marker disappears

## Deviations from Plan

None - plan executed exactly as written.

## Auth Gates

None encountered.

## Self-Check: PASSED

- Files modified exist: AiRewriteDialog.tsx, BuildResumeWorkflow.tsx
- Commits exist: 3e46fd4f, 070c90cb
