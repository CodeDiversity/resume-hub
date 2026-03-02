---
phase: quick
plan: 4
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/features/work-history/components/ImportDialog.tsx
autonomous: true
requirements: []
user_setup: []
must_haves:
  truths:
    - "User can edit parsed work history entries before importing"
    - "Edits persist when importing multiple entries"
  artifacts:
    - path: client/src/features/work-history/components/ImportDialog.tsx
      provides: "Editable parsed entries UI"
      min_lines: 350
  key_links:
    - from: ImportDialog.tsx
      to: parsedEntries state
      via: inline editing
      pattern: "TextField.*onChange.*entry"
---

<objective>
Allow users to edit parsed work history entries before importing to correct parsing mistakes.
</objective>

<context>
@client/src/features/work-history/components/ImportDialog.tsx
</context>

<tasks>

<task type="auto">
  <name>Add inline editing for parsed entries in ImportDialog</name>
  <files>client/src/features/work-history/components/ImportDialog.tsx</files>
  <action>
1. Convert parsedEntries state to use editable fields instead of read-only display
2. Add TextField inputs for each field: company, title, startDate, endDate, location
3. Add an edit toggle button (pencil icon) next to each entry to switch between view/edit mode
4. Keep confidence score display in view mode
5. Maintain the existing import flow - use the edited values when calling importWorkHistory
6. Preserve all existing functionality (tabs, parsing, error handling)
  </action>
  <verify>
    - Import dialog renders with parsed entries in read-only mode initially
    - Clicking edit icon enables TextField inputs for each field
    - Edited values are used when clicking Import button
    - No console errors during edit/save flow
  </verify>
  <done>
    - Parsed entries display in cards with edit toggle
    - User can modify company, title, startDate, endDate, location before import
    - Import uses the edited values
  </done>
</task>

</tasks>

<verification>
- Build passes without errors: cd client && npm run build
- Import dialog opens and parses text correctly
- Edit mode works for each parsed entry
- Import button imports the edited values
</verification>

<success_criteria>
User can edit any parsed field (company, title, dates, location) before importing, and the edited values are persisted to the backend.
</success_criteria>

<output>
After completion, create .planning/quick/4-improve-the-import-work-history/4-SUMMARY.md
</output>
