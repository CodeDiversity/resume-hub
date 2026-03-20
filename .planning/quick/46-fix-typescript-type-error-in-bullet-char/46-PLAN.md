---
phase: quick-46
plan: "01"
type: execute
wave: 1
depends_on: []
files_modified: []
autonomous: true
requirements: []
must_haves:
  truths:
    - "TypeScript compilation passes with no type errors"
  artifacts: []
---

<objective>
Fix TypeScript type error in bullet/chart component callback signature.
</objective>

<execution_context>
@/Users/michaelrobert/.claude/get-shit-done/workflows/execute-plan.md
</execution_context>

<context>
The task description mentions a TypeScript error in "bullet/chart component callback signature". Investigation shows:

1. SkillsSection.tsx has two map callbacks - one for modern variant (no index), one for classic variant (with skillIndex)
2. Commit 24792b93 fixed an unused skillIndex in the modern variant map callback
3. The classic variant at line 67 correctly uses skillIndex for comma separators
4. PDFBulletList.tsx maps over items with index parameter

If no errors exist, this plan verifies no callback signature issues exist.
</context>

<tasks>

<task type="auto">
  <name>Task 1: Verify and fix callback signature issues</name>
  <files>
    - client/src/features/resumes/components/resume-pdf/sections/SkillsSection.tsx
    - client/src/features/resumes/components/resume-pdf/shared/PDFBulletList.tsx
    - client/src/features/resumes/components/resume-pdf/sections/BulletSection.tsx
  </files>
  <action>
    Run TypeScript compiler to identify any remaining type errors:

    ```bash
    cd client && npx tsc --noEmit 2>&1
    ```

    If errors exist, fix the callback signature issues:
    - SkillsSection.tsx line 67: Ensure skillIndex is properly typed as number and used correctly
    - PDFBulletList.tsx line 18: Verify items.map callback signature is correct
    - Any other map callbacks in bullet/chart components

    Common fixes for callback signature issues:
    - Remove unused index parameters from map callbacks (use `_` prefix if must keep)
    - Ensure callback parameters match expected types
    - Add explicit type annotations if TypeScript infers incorrectly
  </action>
  <verify>
    <automated>cd client && npx tsc --noEmit 2>&1</automated>
  </verify>
  <done>TypeScript compiles without errors, all callback signatures are correct</done>
</task>

</tasks>

<verification>
After task: `cd client && npx tsc --noEmit 2>&1` returns no errors.
</verification>

<success_criteria>
TypeScript build completes with zero type errors related to callback signatures in bullet/chart components.
</success_criteria>

<output>
After completion, create `.planning/quick/46-fix-typescript-type-error-in-bullet-char/46-SUMMARY.md`
</output>
