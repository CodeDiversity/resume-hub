---
phase: quick
plan: 11
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/features/bullets/components/BulletForm.tsx
  - client/src/features/bullets/components/__tests__/BulletForm.test.tsx
autonomous: true
requirements:
  - BUGFIX-011
---

<objective>
Fix Build Resume add-bullet crash `TypeError: selectedTags is not iterable`.

Purpose: make BulletForm resilient to malformed runtime `initialTags` input.
Output: add-bullet dialog opens reliably without runtime iterable errors.
</objective>

<tasks>
<task type="auto">
  <name>Task 1: Normalize tag inputs in BulletForm</name>
  <files>client/src/features/bullets/components/BulletForm.tsx</files>
  <action>Add defensive normalization so selected tags and initial tags are always treated as string arrays before iteration or state updates.</action>
  <verify>
    <automated>npm run test:run --prefix client -- BulletForm.test.tsx</automated>
  </verify>
  <done>Add-bullet dialog no longer crashes when runtime tag input shape is unexpected.</done>
</task>

<task type="auto">
  <name>Task 2: Add regression test for malformed initialTags</name>
  <files>client/src/features/bullets/components/__tests__/BulletForm.test.tsx</files>
  <action>Add test passing a non-array runtime `initialTags` value and assert form renders/typing works without exceptions.</action>
  <verify>
    <automated>npm run test:run --prefix client -- BulletForm.test.tsx</automated>
  </verify>
  <done>Regression test protects against iterable crash.</done>
</task>
</tasks>

<success_criteria>
- Clicking Add Bullet no longer throws `selectedTags is not iterable`.
- Regression test covers malformed initialTags runtime shape.
</success_criteria>

<output>
After completion, create `.planning/quick/11-installhook-js-typeerror-selectedtags-is/11-SUMMARY.md`
</output>
