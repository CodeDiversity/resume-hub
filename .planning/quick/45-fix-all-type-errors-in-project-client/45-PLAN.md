---
phase: quick-45
plan: "01"
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/features/resumes/components/templates/ClassicHtml.tsx
  - client/src/features/resumes/components/templates/MinimalHtml.tsx
  - client/src/features/resumes/components/templates/ModernHtml.tsx
  - client/src/features/projects/ProjectForm.tsx
  - client/src/features/jobs/components/__tests__/JobCard.test.tsx
  - client/src/features/resumes/components/__tests__/ResumePreview.test.tsx
  - client/src/features/resumes/components/__tests__/WorkHistorySelector.no-ai.test.tsx
autonomous: true
requirements: []
must_haves:
  truths:
    - "TypeScript compilation passes with no type errors"
  artifacts:
    - path: "client/src/features/resumes/components/templates/*.tsx"
      provides: "CSS overflowWrap property properly typed"
    - path: "client/src/features/projects/ProjectForm.tsx"
      provides: "highlights field properly null-checked"
    - path: "client/src/features/jobs/components/__tests__/JobCard.test.tsx"
      provides: "KeywordMatch mock data matches interface"
    - path: "client/src/features/resumes/components/__tests__/ResumePreview.test.tsx"
      provides: "Section mock data matches interface"
    - path: "client/src/features/resumes/components/__tests__/WorkHistorySelector.no-ai.test.tsx"
      provides: "Bullet mock data matches interface"
---

<objective>
Fix all TypeScript type errors in the client project identified by `tsc -b`.
</objective>

<execution_context>
@/Users/michaelrobert/.claude/get-shit-done/workflows/execute-plan.md
</execution_context>

<tasks>

<task type="auto">
  <name>Task 1: Fix CSS overflowWrap type errors in template files</name>
  <files>
    - client/src/features/resumes/components/templates/ClassicHtml.tsx
    - client/src/features/resumes/components/templates/MinimalHtml.tsx
    - client/src/features/resumes/components/templates/ModernHtml.tsx
  </files>
  <action>
    In each file, fix the `overflowWrap` property in style objects. The issue is that `overflowWrap: string` is too broad - TypeScript expects specific literal values.

    Change from:
    ```typescript
    overflowWrap: string
    ```

    To use `as const` assertion or explicit typing:
    ```typescript
    overflowWrap: 'break-word' as const
    ```

    Or cast the entire style object:
    ```typescript
    style={{ ... } as React.CSSProperties}
    ```
  </action>
  <verify>
    <automated>cd client && npx tsc -b --force 2>&1 | grep -E "(ClassicHtml|MinimalHtml|ModernHtml)" | head -10</automated>
  </verify>
  <done>Template files compile without overflowWrap errors</done>
</task>

<task type="auto">
  <name>Task 2: Fix ProjectForm highlights possibly undefined</name>
  <files>client/src/features/projects/ProjectForm.tsx</files>
  <action>
    The `highlights` variable from `watch("highlights")` is possibly undefined. Add null coalescing to provide default empty array.

    At line 102-103: `const current = highlights.length > 0 ? highlights : [""];`
    Should be: `const current = (highlights ?? []).length > 0 ? highlights : [""];`

    At line 107: `highlights.filter` - highlights could be undefined
    Should be: `(highlights ?? []).filter`

    At line 221: `highlights.length > 0 ? highlights : [""]`
    Should be: `(highlights ?? []).length > 0 ? highlights : [""]`

    At line 238: `highlights.length > 1`
    Should be: `(highlights ?? []).length > 1`
  </action>
  <verify>
    <automated>cd client && npx tsc -b --force 2>&1 | grep "ProjectForm.tsx" | head -10</automated>
  </verify>
  <done>ProjectForm compiles without highlights errors</done>
</task>

<task type="auto">
  <name>Task 3: Fix test file type errors</name>
  <files>
    - client/src/features/jobs/components/__tests__/JobCard.test.tsx
    - client/src/features/resumes/components/__tests__/ResumePreview.test.tsx
    - client/src/features/resumes/components/__tests__/WorkHistorySelector.no-ai.test.tsx
  </files>
  <action>
    Fix mock data in test files to match current type definitions:

    **JobCard.test.tsx**: The KeywordMatch interface has `text, category, startIndex, length, canonicalId` but NOT `score`. Remove `score` property from keyword mocks, or change to use the correct properties (category, startIndex, length, canonicalId).

    **ResumePreview.test.tsx**: The Section type doesn't have a `type` property. Remove `type` from section mocks. Also fix BulletOverrideMap - objects need `bulletId, rationale, source, timestamp` properties.

    **WorkHistorySelector.no-ai.test.tsx**: Bullet type requires `userId, tags, createdAt, updatedAt` properties. Add these to mock bullets, or use `as unknown as Bullet` type assertion for test data.
  </action>
  <verify>
    <automated>cd client && npx tsc -b --force 2>&1 | grep -E "(JobCard.test|ResumePreview.test|WorkHistorySelector.no-ai.test)" | head -20</automated>
  </verify>
  <done>All test files compile without type errors</done>
</task>

</tasks>

<verification>
After all tasks: `cd client && npx tsc -b --force 2>&1` returns no errors.
</verification>

<success_criteria>
TypeScript build completes with zero type errors.
</success_criteria>

<output>
After completion, create `.planning/quick/45-fix-all-type-errors-in-project-client/45-SUMMARY.md`
</output>
