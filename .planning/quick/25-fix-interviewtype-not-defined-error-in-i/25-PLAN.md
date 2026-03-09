---
phase: quick
plan: 25
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/features/interviews/types.ts
  - client/src/features/interviews/components/InterviewCard.tsx
  - client/src/features/interviews/components/InterviewForm.tsx
autonomous: true
requirements: []
---

<objective>
Fix InterviewType not defined error in InterviewCard.tsx caused by TypeScript type/const conflict.
</objective>

<context>
The issue: InterviewType is exported as both a const object and a type with the same name. TypeScript cannot use the same identifier for both, causing "InterviewType is not defined" error when used in type positions.

Current problematic code in types.ts:
```typescript
export const InterviewType = { ... };  // const
export type InterviewType = typeof InterviewType[keyof typeof InterviewType];  // type - CONFLICT!
```
</context>

<tasks>

<task type="auto">
  <name>Fix InterviewType const/type naming conflict in types.ts</name>
  <files>client/src/features/interviews/types.ts</files>
  <action>
Rename the const object from `InterviewType` to `InterviewTypes` (plural) to avoid conflict with the type.

Change line 3 from:
  `export const InterviewType = {`
To:
  `export const InterviewTypes = {`

Update all references within the const object from `InterviewType.PHONE` to `InterviewTypes.PHONE`, etc.

Keep the type as `export type InterviewType = ...` - this will now work correctly because `InterviewTypes` is the const and `InterviewType` is the type.
  </action>
  <verify>
<automated>cd /Users/michaelrobert/Documents/GitHub/resume-hub/client && npx tsc --noEmit --skipLibCheck 2>&1 | grep -E "(InterviewType|error)" | head -20</automated>
  </verify>
  <done>TypeScript compiles without InterviewType errors</done>
</task>

<task type="auto">
  <name>Update InterviewCard.tsx to use renamed InterviewTypes const</name>
  <files>client/src/features/interviews/components/InterviewCard.tsx</files>
  <action>
Update the import to also include `InterviewTypes` (the const) in addition to `InterviewType` (the type).

Change line 16 from:
  `import type { Interview, InterviewType, InterviewOutcome } from "@/features/interviews/types";`
To:
  `import { InterviewTypes, type Interview, type InterviewType, type InterviewOutcome } from "@/features/interviews/types";`

Update lines 23-30 (INTERVIEW_TYPE_ICONS) to use `InterviewTypes.PHONE`, `InterviewTypes.VIDEO`, etc.

Update lines 32-39 (INTERVIEW_TYPE_LABELS) to use `InterviewTypes.PHONE`, `InterviewTypes.VIDEO`, etc.
  </action>
  <verify>
<automated>cd /Users/michaelrobert/Documents/GitHub/resume-hub/client && npx tsc --noEmit --skipLibCheck 2>&1 | grep -i "InterviewCard" | head -10</automated>
  </verify>
  <done>InterviewCard.tsx compiles without errors</done>
</task>

<task type="auto">
  <name>Update InterviewForm.tsx to use renamed InterviewTypes const</name>
  <files>client/src/features/interviews/components/InterviewForm.tsx</files>
  <action>
Update the import to include both `InterviewTypes` (const) and `InterviewType` (type).

Update any references to `InterviewType.PHONE`, `InterviewType.VIDEO`, etc. in the component to use `InterviewTypes.PHONE`, etc.
  </action>
  <verify>
<automated>cd /Users/michaelrobert/Documents/GitHub/resume-hub/client && npx tsc --noEmit --skipLibCheck 2>&1 | grep -i "InterviewForm" | head -10</automated>
  </verify>
  <done>InterviewForm.tsx compiles without errors</done>
</task>

</tasks>

<verification>
Run full TypeScript check to confirm all errors are resolved:
<automated>cd /Users/michaelrobert/Documents/GitHub/resume-hub/client && npx tsc --noEmit --skipLibCheck</automated>
</verification>

<success_criteria>
- No TypeScript errors related to InterviewType
- All interview components compile successfully
</success_criteria>

<output>
After completion, create .planning/quick/25-fix-interviewtype-not-defined-error-in-i/25-SUMMARY.md
</output>
