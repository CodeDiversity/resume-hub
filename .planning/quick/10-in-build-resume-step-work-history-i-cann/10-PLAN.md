---
phase: quick
plan: 10
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/features/resumes/components/WorkHistorySelector.tsx
  - client/src/features/resumes/components/__tests__/WorkHistorySelector.test.tsx
autonomous: true
requirements:
  - BUGFIX-010
---

<objective>
Fix Build Resume Work History bullet selection so individual bullets can be selected reliably.

Purpose: prevent drag-and-drop pointer handling from interfering with checkbox interaction.
Output: stable bullet checkbox selection behavior in Work History step.
</objective>

<tasks>
<task type="auto">
  <name>Task 1: Harden checkbox interaction against DnD pointer capture</name>
  <files>client/src/features/resumes/components/WorkHistorySelector.tsx</files>
  <action>Adjust DnD PointerSensor activation and checkbox pointer/click handling so checkbox interactions are treated as selection, not drag initiations.</action>
  <verify>
    <automated>npm run test:run --prefix client -- WorkHistorySelector.test.tsx</automated>
  </verify>
  <done>Individual and job-level bullet selections respond reliably in Work History step.</done>
</task>

<task type="auto">
  <name>Task 2: Add regression coverage for bullet checkbox toggle</name>
  <files>client/src/features/resumes/components/__tests__/WorkHistorySelector.test.tsx</files>
  <action>Add a test that opens a job row, clicks an individual bullet checkbox, and asserts expected `onSelectionChange` output.</action>
  <verify>
    <automated>npm run test:run --prefix client -- WorkHistorySelector.test.tsx</automated>
  </verify>
  <done>Test fails before fix and passes after fix, guarding against future interaction regressions.</done>
</task>
</tasks>

<success_criteria>
- Users can select bullet points in Build Resume Work History step.
- Regression test covers individual bullet checkbox selection.
</success_criteria>

<output>
After completion, create `.planning/quick/10-in-build-resume-step-work-history-i-cann/10-SUMMARY.md`
</output>
