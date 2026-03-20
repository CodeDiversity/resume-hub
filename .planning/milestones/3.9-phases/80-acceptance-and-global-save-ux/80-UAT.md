---
status: diagnosed
phase: 80-acceptance-and-global-save-ux
source: 80-01-SUMMARY.md, 80-02-SUMMARY.md, 80-03-SUMMARY.md
started: 2026-03-14T18:35:00Z
updated: 2026-03-14T18:51:00Z
---

## Current Test

[testing complete]

## Tests

### 1. Two-Step Accept Flow
expected: Click Accept button, confirmation dialog appears with global impact warning and preview text
result: pass

### 2. Global Impact Warning
expected: Warning text "This will update the canonical bullet text for all resumes using this bullet." appears below the rewrite before accepting
result: pass

### 3. Draft Indicator in Dialog
expected: After generating or editing a rewrite, a "Draft" chip (info color) appears next to "AI Rewrite" label in the dialog
result: pass

### 4. Save Globally Action
expected: Clicking "Save Globally" in the confirmation dialog triggers the global save and closes the dialog on success
result: pass

### 5. Cancel Keeps Draft
expected: Clicking Cancel in the confirmation dialog returns to the dialog with the draft text still visible (not cleared)
result: pass

### 6. Draft Marker on Bullet Row
expected: In the bullet list (WorkHistorySelector), bullets with local overrides show a "Draft" marker (info color)
result: issue
reported: "fail"
severity: major

### 7. Saved Globally Marker
expected: In the bullet list, AI-optimized bullets without local override show a "Saved globally" marker (success color)
result: pass

### 8. Stale-Save Error Handling
expected: When a concurrent modification error occurs, an error message "This bullet was modified by someone else" appears with Regenerate and Retry buttons
result: pass

### 9. Deleted Bullet Error Handling
expected: When the bullet is deleted, an error message "This bullet was deleted" appears with a Close button and guidance
result: pass

### 10. Draft Preserved on Error
expected: When a save fails, the draft text in the dialog is preserved so the user can retry without re-entering text
result: pass

## Summary

total: 10
passed: 9
issues: 1
pending: 0
skipped: 0

## Gaps

- truth: "In the bullet list (WorkHistorySelector), bullets with local overrides show a 'Draft' marker (info color)"
  status: failed
  reason: "User reported: fail"
  severity: major
  test: 6
  root_cause: "The Draft marker UI exists but bulletOverrides state is never populated - there's no code that stores local overrides when users edit bullets"
  artifacts:
    - path: "client/src/features/resumes/components/WorkHistorySelector.tsx"
      issue: "UI logic exists (lines 250-251: isDraft = !!override) but override is always undefined because bulletOverrides map is never populated"
    - path: "client/src/features/resumes/components/build-resume"
      issue: "No code dispatches 'bullet-override/set' action or otherwise populates bulletOverrides"
  missing:
    - "Add state management for bulletOverrides in BuildResumeWorkflow"
    - "Wire up AI rewrite flow to store local override before global save"
    - "Or provide alternative UX for creating local draft edits"
  debug_session: ""