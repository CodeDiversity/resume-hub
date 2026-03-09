---
phase: quick
plan: 26
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/features/applications/components/ApplicationKanban.tsx
autonomous: true
requirements: []
---

<objective>
Fix Kanban card width to fill full column space in the ApplicationKanban component.

Purpose: Cards currently don't have explicit width, causing them to not fill the full column width. Adding `width: "100%"` to the Card component will make cards span the full column width.

Output: Updated ApplicationKanban.tsx with cards filling full column width
</objective>

<execution_context>
@/Users/michaelrobert/.claude/get-shit-done/workflows/execute-plan.md
@/Users/michaelrobert/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@client/src/features/applications/components/ApplicationKanban.tsx

The issue is in the Card component on line 170-175:
```jsx
<Card
  ref={setNodeRef}
  style={style}
  {...attributes}
  {...listeners}
  sx={{ mb: 1, cursor: "grab", "&:hover": { boxShadow: 3 }, display: "flex" }}
  onClick={onEdit}
>
```

The Card is missing `width: "100%"` to fill the column. The column has `minWidth: 280, flex: "1 0 auto"`.
</context>

<tasks>

<task type="auto">
  <name>Task 1: Add width: "100%" to Kanban Card component</name>
  <files>client/src/features/applications/components/ApplicationKanban.tsx</files>
  <action>
Add `width: "100%"` to the Card's sx prop on line 175 in the ApplicationCard component.

Current (line 175):
```jsx
sx={{ mb: 1, cursor: "grab", "&:hover": { boxShadow: 3 }, display: "flex" }}
```

Updated:
```jsx
sx={{ width: "100%", mb: 1, cursor: "grab", "&:hover": { boxShadow: 3 }, display: "flex" }}
```
  </action>
  <verify>
    <automated>cd /Users/michaelrobert/Documents/GitHub/resume-hub/client && npm run lint:ci</automated>
  </verify>
  <done>Cards now span full column width in Kanban view</done>
</task>

</tasks>

<verification>
Run lint to verify no errors were introduced
</verification>

<success_criteria>
- Card component has `width: "100%"` in its sx prop
- Lint passes without errors
</success_criteria>

<output>
After completion, create `.planning/quick/26-fix-kanban-card-width-to-fill-full-colum/26-SUMMARY.md`
</output>
