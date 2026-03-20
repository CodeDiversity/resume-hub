# Quick Task 36: Remove Unused Experience Section

## Summary

Removed the unused "Experience" section from the resume builder.

## Changes Made

1. **BuildResumeWorkflow.tsx** - Removed the "Experience" section from `DEFAULT_SECTIONS`:
   - Removed section with `type: "experience"`
   - Reordered remaining sections (Projects now order 0, etc.)

2. **TailoringPanel.tsx** - Removed auto-toggle logic for Experience section:
   - Removed the else block that tried to toggle visibility of a non-existent Experience section

## Rationale

The "Experience" section (type: "experience") was never populated with bullets because:
- There was no merge function for it (only `mergeWorkHistoryBulletsIntoSections`, `mergeSkillsIntoSections`, `mergeProjectsIntoSections`)
- Users select bullets in the "Experience" step, but these are stored in `workHistoryBulletIds` and only go to the "Work History" section
- The section was redundant with "Work History"

Removing it simplifies the codebase and eliminates dead code.

## Tests

All 234 resume tests pass.
