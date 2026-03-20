---
phase: quick-37
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx
autonomous: true
requirements:
  - quick-37
---

<objective>
Reorder the default sections in the Organize feature to have Work History at the top, followed by Skills, Projects, Training, and Education.

Purpose: Users expect Work History (their most important section) to appear first when organizing resume sections.

Output: Modified DEFAULT_SECTIONS array in BuildResumeWorkflow.tsx
</objective>

<execution_context>
@/Users/michaelrobert/.claude/get-shit-done/workflows/execute-plan.md
@/Users/michaelrobert/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
Current DEFAULT_SECTIONS order (lines 117-147 in BuildResumeWorkflow.tsx):
- Projects (order 0), Skills (order 1), Education (order 2), Training (order 3), Work History (order 4)

Desired order:
- Work History (order 0), Skills (order 1), Projects (order 2), Training (order 3), Education (order 4)
</context>

<tasks>

<task type="auto">
  <name>Task 1: Reorder DEFAULT_SECTIONS array</name>
  <files>client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx</files>
  <action>
    Update the DEFAULT_SECTIONS array (lines 117-147) to the new order:
    1. Work History (order: 0)
    2. Skills (order: 1)
    3. Projects (order: 2)
    4. Training (order: 3)
    5. Education (order: 4)

    Simply reorder the array entries and update their order values accordingly.
  </action>
  <verify>
    <automated>npm run lint -- --filter "BuildResumeWorkflow" 2>/dev/null || npx eslint client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx --max-warnings 0</automated>
  </verify>
  <done>DEFAULT_SECTIONS array reordered with Work History at order 0, followed by Skills, Projects, Training, Education</done>
</task>

</tasks>

<verification>
- File compiles without errors
- ESLint passes with no warnings
</verification>

<success_criteria>
- DEFAULT_SECTIONS array reflects new order: Work History (0), Skills (1), Projects (2), Training (3), Education (4)
</success_criteria>

<output>
After completion, create `.planning/quick/37-work-history-should-be-defaulted-to-the-/37-SUMMARY.md`
</output>
