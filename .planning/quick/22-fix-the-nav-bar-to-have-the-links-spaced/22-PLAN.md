---
phase: quick
plan: 22
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/components/navigation/NavigationBar.tsx
autonomous: true
requirements: []
user_setup: []
---

<objective>
Fix the navigation bar to have links spaced out evenly across the full width on desktop.
</objective>

<context>
@client/src/components/navigation/NavigationBar.tsx

The desktop navigation is in the `<Box>` starting at line 249. Current structure:
- Outer Box: `display: 'flex', gap: 2, flexGrow: 1, alignItems: 'center'`
- Inner group Box: `display: 'flex', alignItems: 'center', gap: 1`

This creates fixed gaps between groups, not evenly distributed links.
</context>

<tasks>

<task type="auto">
  <name>Fix desktop nav links to space evenly</name>
  <files>client/src/components/navigation/NavigationBar.tsx</files>
  <action>
Update the desktop navigation Box (line 249) to use `justifyContent: 'space-between'` instead of `gap: 2` for even distribution. Keep inner group Box gap at 1 for separator spacing within groups.
  </action>
  <verify>
    <automated>npm run lint:ci -- --quiet 2>/dev/null | head -20</automated>
  </verify>
  <done>Desktop nav links are evenly spaced across full toolbar width</done>
</task>

</tasks>

<verification>
- Run lint to verify no syntax errors
- Verify navigation still renders correctly
</verification>

<success_criteria>
Desktop navigation links are distributed evenly across the toolbar with equal spacing between items
</success_criteria>

<output>
After completion, update the quick task tracking in STATE.md with commit info
</output>
