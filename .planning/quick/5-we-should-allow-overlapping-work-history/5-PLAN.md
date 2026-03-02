---
phase: quick
plan: 5
type: execute
wave: 1
depends_on: []
files_modified: []
autonomous: true
requirements: []
user_setup: []
must_haves:
  truths:
    - "Users can create work history entries with overlapping dates"
    - "Users can update work history entries to have overlapping dates"
    - "Bulk import allows overlapping entries without skipping"
    - "Import success message no longer mentions skipped entries"
  artifacts:
    - path: "server/src/work-history/work-history.service.ts"
      contains: "findOverlapping"
      should_not_contain: true
    - path: "client/src/features/work-history/components/ImportDialog.tsx"
      contains: "date overlap"
      should_not_contain: true
  key_links:
    - from: "work-history.service.ts"
      to: "database"
      via: "create/update/import operations"
      removed: "overlap validation"
---

<objective>
Allow overlapping work history entries. People often have multiple jobs simultaneously, so the current overlap validation needs to be removed.

Purpose: Enable users to add concurrent job positions (e.g., part-time work alongside full-time employment)
Output: Work history entries can have overlapping date ranges
</objective>

<context>
@/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/work-history/work-history.service.ts
@/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/work-history/components/ImportDialog.tsx
</context>

<tasks>

<task type="auto">
  <name>Task 1: Remove overlap validation from work-history.service.ts</name>
  <files>server/src/work-history/work-history.service.ts</files>
  <action>
Remove overlap validation from three methods:

1. **create() method (lines ~69-76)**: Remove the `findOverlapping` check and error throwing for overlaps.

2. **update() method (lines ~140-166)**: Remove the `findOverlapping` check and `overlapError` variable.

3. **bulkImport() method (lines ~330-347)**: Remove overlap checking logic that filters and reports overlaps. Keep the import logic but remove the overlap skip behavior.

Also remove the private `findOverlapping()` helper method since it's no longer needed.
  </action>
  <verify>
<automated>grep -n "findOverlapping\|overlap\|Overlap" server/src/work-history/work-history.service.ts | grep -v "// " | wc -l</automated>
  </verify>
  <done>No overlap validation exists in work-history.service.ts</done>
</task>

<task type="auto">
  <name>Task 2: Remove overlap skip message from ImportDialog.tsx</name>
  <files>client/src/features/work-history/components/ImportDialog.tsx</files>
  <action>
Remove the conditional message about skipped entries due to date overlaps (around line 247):
`{importResult.skipped > 0 && \`. ${importResult.skipped} entries were skipped due to date overlaps.\`}`

The Alert should only show the success message with the imported count.
  </action>
  <verify>
<automated>grep -n "date overlap\|date overlaps" client/src/features/work-history/components/ImportDialog.tsx</automated>
  </verify>
  <done>No overlap message appears in ImportDialog after successful import</done>
</task>

</tasks>

<verification>
After both tasks:
- Work history entries can be created with overlapping dates
- Work history entries can be updated with overlapping dates
- Bulk import allows overlapping entries (no skip behavior)
- Import success message no longer mentions skipped entries
</verification>

<success_criteria>
Users can add multiple work history entries with overlapping date ranges (e.g., full-time job + part-time job at the same time)
</success_criteria>

<output>
After completion, create `.planning/quick/5-we-should-allow-overlapping-work-history/5-SUMMARY.md`
</output>
