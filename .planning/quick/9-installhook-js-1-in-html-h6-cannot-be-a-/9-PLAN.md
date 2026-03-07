---
phase: quick
plan: 9
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/features/bullets/components/BulletForm.tsx
  - client/src/features/resumes/components/build-resume/TailoringPanel.tsx
autonomous: true
requirements:
  - BUGFIX-009
---

<objective>
Fix hydration and focus errors in the add-bullet flow so users can type bullet text reliably.

Purpose: remove invalid heading nesting inside MUI dialog title and prevent focus lock issues that block typing.
Output: Accessible dialog title markup and a working add-bullet input experience.
</objective>

<tasks>

<task type="auto">
  <name>Task 1: Fix dialog title heading hierarchy</name>
  <files>client/src/features/bullets/components/BulletForm.tsx, client/src/features/resumes/components/build-resume/TailoringPanel.tsx</files>
  <action>Locate the add-bullet dialog title rendering and remove nested heading tags by ensuring only one heading level is rendered (e.g., use DialogTitle text directly or inner Typography component set to component="span").</action>
  <verify>
    <automated>npm run test:run --prefix client -- BulletForm</automated>
  </verify>
  <done>No nested heading warnings for add-bullet dialog title.</done>
</task>

<task type="auto">
  <name>Task 2: Verify typing and focus behavior in add-bullet flow</name>
  <files>client/src/features/bullets/components/BulletForm.tsx, client/src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.test.tsx</files>
  <action>Ensure form field wiring/focus behavior allows typing after opening add-bullet dialog. Update/add tests to cover opening dialog and typing into bullet input.</action>
  <verify>
    <automated>npm run test:run --prefix client -- BuildResumeWorkflow.test.tsx</automated>
  </verify>
  <done>Add-bullet input accepts user typing and tests pass.</done>
</task>

</tasks>

<success_criteria>
- Add-bullet dialog no longer renders invalid nested heading tags.
- User can type a bullet point in add-bullet dialog without focus/accessibility blocking.
</success_criteria>

<output>
After completion, create `.planning/quick/9-installhook-js-1-in-html-h6-cannot-be-a-/9-SUMMARY.md`
</output>
