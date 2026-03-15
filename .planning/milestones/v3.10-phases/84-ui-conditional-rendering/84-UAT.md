---
status: testing
phase: 84-ui-conditional-rendering
source: 84-01-SUMMARY.md, 84-02-SUMMARY.md
started: 2026-03-14T23:00:00Z
updated: 2026-03-14T23:00:00Z
---

## Current Test

number: 1
name: AI route guard redirects when disabled
expected: |
  Navigating to /jobs/:id/analysis or /jobs/:id/parse when AI is disabled redirects to /jobs. No 404 or error shown.
awaiting: user response

## Tests

### 1. AI route guard redirects when disabled
expected: Navigating to /jobs/:id/analysis or /jobs/:id/parse when AI is disabled redirects to /jobs. No 404 or error shown.
result: [pending]

### 2. View Analysis button hidden when AI disabled
expected: On JobDetailPage, the "View Analysis" button is not rendered when AI is disabled. Tailoring Insights button remains visible.
result: [pending]

### 3. AI rewrite triggers hidden in WorkHistorySelector
expected: In WorkHistorySelector, the AutoFix icon button and Draft/Saved globally chips are not rendered when AI is disabled.
result: [pending]

### 4. AI Rewrite dialog not mounted when AI disabled
expected: In BuildResumeWorkflow, the AiRewriteDialog component is not mounted when AI is disabled. No prop passed to trigger it.
result: [pending]

## Summary

total: 4
passed: 0
issues: 0
pending: 4
skipped: 0

## Gaps

[none yet]
