---
phase: 80-acceptance-and-global-save-ux
verified: 2026-03-14T18:30:00Z
status: human_needed
score: 9/9 must-haves verified
re_verification: false
gaps: []
human_verification:
  - test: "Two-step accept flow - Accept button click shows confirmation dialog"
    expected: "Click Accept shows confirmation dialog with global-impact warning and preview of bullet text"
    why_human: "Cannot programmatically verify UI dialog rendering and user interaction flow"
  - test: "Draft marker appears after generating or editing rewrite"
    expected: "Draft chip (info color) appears next to 'AI Rewrite' label in dialog and bullet row in WorkHistorySelector"
    why_human: "Cannot programmatically verify visual rendering of Chip components"
  - test: "Saved globally marker appears after successful save"
    expected: "Success chip appears on bullet rows in WorkHistorySelector after global save"
    why_human: "Cannot programmatically verify visual rendering of Chip components"
  - test: "Stale-save error shows Regenerate and Retry buttons"
    expected: "Error alert with actionable buttons appears when concurrent modification detected"
    why_human: "Cannot programmatically trigger error conditions to verify error UI"
  - test: "Deleted bullet error shows Close button with guidance"
    expected: "Error alert with 'This bullet was deleted' message and Close button"
    why_human: "Cannot programmatically trigger deleted bullet error condition"
---

# Phase 80: Acceptance and Global Save UX Verification Report

**Phase Goal:** Preserve the existing trust boundary while making it clear when an accepted rewrite will globally update the shared bullet and when that save succeeds.

**Verified:** 2026-03-14
**Status:** human_needed
**Re-verification:** No - initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | User can see Draft marker on bullets with local overrides | ✓ VERIFIED | WorkHistorySelector.tsx lines 251-252, 332-340: `isDraft = !!override` renders Chip with "Draft" label, color="info" |
| 2 | User can see Saved globally marker on bullets that are AI-optimized with no override | ✓ VERIFIED | WorkHistorySelector.tsx lines 252, 341-349: `isSavedGlobally = bullet.isAiOptimized && !isDraft` renders Chip with "Saved globally", color="success" |
| 3 | User sees global-impact warning before accepting a rewrite | ✓ VERIFIED | AiRewriteDialog.tsx lines 450-454: Alert with "This will update the canonical bullet text for all resumes using this bullet." |
| 4 | User must confirm with explicit Save Globally action | ✓ VERIFIED | AiRewriteDialog.tsx lines 111-116 sets showConfirm=true on Accept, lines 459-506 show confirmation Dialog with "Save Globally" button |
| 5 | Draft state is visually labeled as a draft rewrite | ✓ VERIFIED | AiRewriteDialog.tsx lines 371-378: hasDraft state triggers Chip with "Draft", color="info", variant="outlined" |
| 6 | Confirmation dialog shows preview of final bullet text | ✓ VERIFIED | AiRewriteDialog.tsx lines 476-489: Box displays editedText as preview |
| 7 | Stale-save failures show actionable error with retry/regenerate options | ✓ VERIFIED | AiRewriteDialog.tsx lines 239-269: Alert with title "This bullet was modified by someone else", Regenerate and Retry buttons |
| 8 | Deleted bullet errors guide user to recreate the bullet | ✓ VERIFIED | AiRewriteDialog.tsx lines 271-289: Alert with title "This bullet was deleted", guidance text, Close button |
| 9 | Draft text is preserved on save failure to prevent data loss | ✓ VERIFIED | handleConfirmSave (lines 118-132) catches error, sets error/errorType, does NOT clear editedText - preserved for retry |

**Score:** 9/9 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx` | Two-step accept flow, confirmation dialog, global-impact warning, draft indicator, error handling | ✓ VERIFIED | showConfirm state (line 67), hasDraft state (line 68), detectErrorType function (lines 160-179), confirmation Dialog (lines 459-506), error Alert with action buttons (lines 237-308) |
| `client/src/features/resumes/components/WorkHistorySelector.tsx` | Bullet row rendering with draft/saved markers | ✓ VERIFIED | isDraft/isSavedGlobally logic (lines 251-252), Chip components for markers (lines 332-349), bulletOverrides prop (line 56, 119, 398, 695) |
| `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` | Error propagation to dialog | ✓ VERIFIED | handleAcceptAiRewrite (lines 607-629) catches error, shows snackbar, re-throws error for dialog detection |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| AiRewriteDialog.tsx | onAccept prop | handleConfirmSave calls onAccept with editedText | ✓ WIRED | Lines 118-132: onAccept called after confirmation, editedText passed |
| BuildResumeWorkflow | AiRewriteDialog | onAccept={handleAcceptAiRewrite} | ✓ WIRED | Line 1038: prop passed correctly |
| BuildResumeWorkflow | saveBullet | await saveBullet in handleAcceptAiRewrite | ✓ WIRED | Line 611: saveBullet called with bulletId and rewrittenText |
| ExperienceStep | WorkHistorySelector | bulletOverrides prop | ✓ WIRED | Verified bulletOverrides passed through |
| Error throw | Error catch | Re-throw in handleAcceptAiRewrite | ✓ WIRED | Line 627: throw err propagates to dialog catch block |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| AI-08 | 80-01, 80-03 | User can persist an accepted AI rewrite through the bullet save path | ✓ SATISFIED | handleConfirmSave calls onAccept which calls saveBullet, updates canonical bullet |
| AI-10 | 80-01, 80-02 | User can distinguish generated draft rewrites from explicit save action | ✓ SATISFIED | Draft marker (info chip) in dialog and WorkHistorySelector, Saved globally marker (success chip), global-impact warning, two-step confirmation |

### Anti-Patterns Found

No anti-patterns found. Implementation is substantive:
- No placeholder comments or TODO markers in key files
- No empty implementations (all handlers have actual logic)
- No console.log-only implementations

### Human Verification Required

1. **Two-step accept flow** - Click Accept button, verify confirmation dialog appears with global-impact warning text and preview of bullet text being saved
2. **Draft indicator in dialog** - Generate rewrite, verify "Draft" chip appears next to "AI Rewrite" label
3. **Draft indicator in bullet list** - After accepting and saving, verify "Saved globally" chip appears on bullet row in WorkHistorySelector
4. **Stale-save error handling** - Trigger concurrent modification error (simulate), verify Regenerate and Retry buttons appear with appropriate messaging
5. **Deleted bullet error handling** - Trigger deleted bullet error (simulate), verify "Close" button and guidance message appear

### Gaps Summary

No gaps found. All implementation artifacts are in place and substantive.

The phase achieved its goal: the trust boundary is preserved through explicit user confirmation before global updates, and users can clearly distinguish between draft rewrites and globally saved bullets through visual markers.

---

_Verified: 2026-03-14_
_Verifier: Claude (gsd-verifier)_
