---
phase: quick
plan: 12
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/features/bullets/components/BulletForm.tsx
  - client/src/features/bullets/components/__tests__/BulletForm.test.tsx
autonomous: true
requirements:
  - BUGFIX-012
---

<objective>
Fix React dev warning in add-bullet flow: `installHook.js:1` key prop spread warning when linking work history.

Purpose: remove invalid `key` propagation from spread props in Work History autocomplete tag rendering.
Output: linking work history while creating a new bullet works without key-prop spread warnings.
</objective>

<tasks>
<task type="auto">
  <name>Task 1: Remove key from spread props in work-history tag chips</name>
  <files>client/src/features/bullets/components/BulletForm.tsx</files>
  <action>Update the `Autocomplete` `renderTags` mapping to extract `key` from `getTagProps({ index })`, pass `key` directly on `Chip`, and spread only the remaining props so React no longer receives a spread object containing `key`.</action>
  <verify>
    <automated>npm run test:run --prefix client -- BulletForm.test.tsx</automated>
  </verify>
  <done>Work-history linked tag chips render without key-prop spread warning.</done>
</task>

<task type="auto">
  <name>Task 2: Add regression test for linked work-history chip rendering</name>
  <files>client/src/features/bullets/components/__tests__/BulletForm.test.tsx</files>
  <action>Add a test that exercises Work History selection/chip rendering in create-bullet mode and asserts no key-prop spread warning is logged during render/update.</action>
  <verify>
    <automated>npm run test:run --prefix client -- BulletForm.test.tsx</automated>
  </verify>
  <done>Test guards against reintroducing installHook key-prop spread warning in BulletForm.</done>
</task>
</tasks>

<success_criteria>
- Linking work history while creating a bullet does not trigger the React key-prop spread warning.
- BulletForm regression test covers the linked-work-history chip path.
</success_criteria>

<output>
After completion, create `.planning/quick/12-installhook-js-1-key-prop-spread-warning/12-SUMMARY.md`
</output>
