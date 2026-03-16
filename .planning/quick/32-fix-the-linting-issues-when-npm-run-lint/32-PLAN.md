---
phase: quick
plan: 32
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/features/interviews/components/InterviewForm.tsx
  - client/src/pages/ProfilePage.tsx
autonomous: true
requirements: []
---

<objective>
Fix linting issues when npm run lint is executed.

Purpose: Clean up unused imports and missing dependencies to pass lint checks.
Output: Lint-clean codebase.
</objective>

<context>
@/Users/michaelrobert/Documents/GitHub/resume-hub/AGENTS.md
</context>

<tasks>

<task type="auto">
  <name>Task 1: Remove unused InterviewOutcome import</name>
  <files>client/src/features/interviews/components/InterviewForm.tsx</files>
  <action>
    Remove the unused `InterviewOutcome` type import on line 27. The import statement should change from:
    ```
    import { InterviewTypes, type Interview, type InterviewType, type InterviewOutcome, type CreateInterviewDto, type UpdateInterviewDto } from ...
    ```
    to:
    ```
    import { InterviewTypes, type Interview, type InterviewType, type CreateInterviewDto, type UpdateInterviewDto } from ...
    ```
  </action>
  <verify>
    <automated>cd /Users/michaelrobert/Documents/GitHub/resume-hub/client && npx eslint src/features/interviews/components/InterviewForm.tsx 2>&1 | grep -c "no-unused-vars"</automated>
  </verify>
  <done>No @typescript-eslint/no-unused-vars error for InterviewOutcome</done>
</task>

<task type="auto">
  <name>Task 2: Fix missing useEffect dependency in ProfilePage</name>
  <files>client/src/pages/ProfilePage.tsx</files>
  <action>
    Add `loadProfile` to the useEffect dependency array on line 164. Change:
    ```
    }, []);
    ```
    to:
    ```
    }, [loadProfile]);
    ```
  </action>
  <verify>
    <automated>cd /Users/michaelrobert/Documents/GitHub/resume-hub/client && npx eslint src/pages/ProfilePage.tsx 2>&1 | grep -c "exhaustive-deps"</automated>
  </verify>
  <done>No react-hooks/exhaustive-deps warning for loadProfile</done>
</task>

</tasks>

<verification>
Run `npm run lint:ci` to confirm all errors are resolved.
</verification>

<success_criteria>
- `npm run lint:ci` exits with code 0
- No @typescript-eslint/no-unused-vars errors
- No react-hooks/exhaustive-deps errors (the 5 warnings about "incompatible library" are informational and expected when using react-hook-form's watch())
</success_criteria>

<output>
After completion, create `.planning/quick/32-fix-the-linting-issues-when-npm-run-lint/32-SUMMARY.md`
</output>
