---
phase: quick
plan: 2
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/pages/BulletLibraryPage.tsx
autonomous: true
requirements: []
must_haves:
  truths:
    - "User sees only one working Add Bullet button on the Bullet Library page"
  artifacts:
    - path: "client/src/pages/BulletLibraryPage.tsx"
      contains: "Only one Add Bullet button (the inline form in BulletLibrary component)"
  key_links:
    - from: "BulletLibraryPage.tsx"
      to: "BulletLibrary component"
      via: "inline Add Bullet button"
---

<objective>
Remove the broken "Add Bullet" button from BulletLibraryPage.tsx that navigates to non-existent route /bullets/new.

Purpose: Clean up UI - there are two "Add Bullet" buttons but only one works. Keep the working inline form in BulletLibrary component.

Output: Single working Add Bullet button on the Bullet Library page.
</objective>

<execution_context>
@/Users/michaelrobert/.claude/get-shit-done/workflows/execute-plan.md
@/Users/michaelrobert/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@client/src/pages/BulletLibraryPage.tsx
@client/src/features/bullets/components/BulletLibrary.tsx

<!-- Current state shows: -->
<!-- - BulletLibraryPage has two buttons at top: "Create from Template" (/bullets/add) and "Add Bullet" (/bullets/new - BROKEN) -->
<!-- - BulletLibrary component has its own "Add Bullet" button that opens inline form (WORKS) -->
</context>

<tasks>

<task type="auto">
  <name>Remove broken Add Bullet button from page header</name>
  <files>client/src/pages/BulletLibraryPage.tsx</files>
  <action>
    Remove the "Add Bullet" button that navigates to /bullets/new. Keep only the "Create from Template" button. The BulletLibrary component already has a working "Add Bullet" button that opens an inline form - this is the one users should use.

    Specifically:
    - Remove lines 23-28 (the second Button with onClick navigate('/bullets/new'))
    - Keep the "Create from Template" button (lines 17-22)
    - The remaining single button should be "Create from Template"
  </action>
  <verify>
    <automated>grep -n "navigate.*bullets/new" client/src/pages/BulletLibraryPage.tsx || echo "SUCCESS: Broken button removed"</automated>
  </verify>
  <done>BulletLibraryPage.tsx no longer has a button navigating to /bullets/new</done>
</task>

</tasks>

<verification>
[ ] BulletLibraryPage.tsx has only "Create from Template" button in header
[ ] No references to /bullets/new route remain in the file
[ ] BulletLibrary component's inline "Add Bullet" button remains functional
</verification>

<success_criteria>
User sees only one button for creating bullets ("Create from Template") at top of page, plus the working inline "Add Bullet" button in the BulletLibrary component. No broken navigation to non-existent route.
</success_criteria>

<output>
After completion, create `.planning/quick/2-there-are-two-add-bullet-buttons-and-the/2-SUMMARY.md`
</output>
