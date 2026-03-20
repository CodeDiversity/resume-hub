---
phase: quick-42
plan: 42
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/features/resumes/components/build-resume/types.ts
  - client/src/features/resumes/components/build-resume/ResumeStyleControls.tsx
  - client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx
autonomous: true
requirements: []
must_haves:
  truths:
    - "User sees 7 fonts in the builder font dropdown (Inter, Roboto, Open Sans, Lato, Source Sans 3, Montserrat, Lora)"
    - "All 7 fonts render correctly in the PDF export"
  artifacts:
    - path: "client/src/features/resumes/components/build-resume/types.ts"
      contains: "FontFamily = 'Inter' | 'Roboto' | 'Open Sans' | 'Lato' | 'Source Sans 3' | 'Montserrat' | 'Lora'"
    - path: "client/src/features/resumes/components/build-resume/ResumeStyleControls.tsx"
      contains: "FONT_OPTIONS includes all 7 fonts"
    - path: "client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx"
      contains: "ALLOWED_FONT_FAMILIES includes all 7 fonts"
  key_links:
    - from: "ResumeStyleControls.tsx FONT_OPTIONS"
      to: "types.ts FontFamily"
      via: "type annotation"
    - from: "BuildResumeWorkflow.tsx ALLOWED_FONT_FAMILIES"
      to: "types.ts FontFamily"
      via: "validation"
---

<objective>
Fix the font dropdown in the builder's Review & Export step to show all 7 available fonts instead of only 4.
</objective>

<execution_context>
@/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/resumes/components/build-resume/types.ts
@/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/resumes/components/build-resume/ResumeStyleControls.tsx
@/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx
@/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/resumes/utils/fontLoader.ts
</execution_context>

<interfaces>
<!-- fontLoader.ts defines the authoritative font list -->
From fontLoader.ts (line 15-25):
```typescript
export const FONT_FAMILIES = {
  // Sans-serif fonts
  inter: 'Inter',
  roboto: 'Roboto',
  openSans: 'Open Sans',
  lato: 'Lato',
  sourceSans3: 'Source Sans 3',
  montserrat: 'Montserrat',
  // Serif fonts
  lora: 'Lora',
} as const;
```

This is the source of truth. The dropdown, type, and validation must match these 7 fonts. Arial was never in fontLoader.ts and should be removed.
</interfaces>

<tasks>

<task type="auto">
  <name>Task 1: Update FontFamily type and all font option lists to include all 7 fonts</name>
  <files>
    client/src/features/resumes/components/build-resume/types.ts
    client/src/features/resumes/components/build-resume/ResumeStyleControls.tsx
    client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx
  </files>
  <action>
    Update three locations to use all 7 fonts from fontLoader.ts (Inter, Roboto, Open Sans, Lato, Source Sans 3, Montserrat, Lora). Remove Arial from all three since it is not in fontLoader.ts and does not render properly as a web font.

    1. In types.ts line 5, change:
       FROM: export type FontFamily = 'Roboto' | 'Open Sans' | 'Lato' | 'Arial';
       TO:   export type FontFamily = 'Inter' | 'Roboto' | 'Open Sans' | 'Lato' | 'Source Sans 3' | 'Montserrat' | 'Lora';

    2. In ResumeStyleControls.tsx line 18, change:
       FROM: const FONT_OPTIONS: FontFamily[] = ['Roboto', 'Open Sans', 'Lato', 'Arial'];
       TO:   const FONT_OPTIONS: FontFamily[] = ['Inter', 'Roboto', 'Open Sans', 'Lato', 'Source Sans 3', 'Montserrat', 'Lora'];

    3. In BuildResumeWorkflow.tsx line 52, change:
       FROM: const ALLOWED_FONT_FAMILIES = ['Roboto', 'Open Sans', 'Lato', 'Arial'] as const;
       TO:   const ALLOWED_FONT_FAMILIES = ['Inter', 'Roboto', 'Open Sans', 'Lato', 'Source Sans 3', 'Montserrat', 'Lora'] as const;
  </action>
  <verify>
    <automated>grep -n "FontFamily\|FONT_OPTIONS\|ALLOWED_FONT_FAMILIES" client/src/features/resumes/components/build-resume/types.ts client/src/features/resumes/components/build-resume/ResumeStyleControls.tsx client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx | grep -E "(Inter|Source Sans 3|Montserrat|Lora)"</automated>
  </verify>
  <done>FontFamily type and all font option lists include all 7 fonts: Inter, Roboto, Open Sans, Lato, Source Sans 3, Montserrat, Lora. Arial removed from all three locations.</done>
</task>

</tasks>

<verification>
Run `grep -n "FontFamily" client/src/features/resumes/components/build-resume/types.ts` to confirm the type has 7 options. Run the build to ensure no type errors.
</verification>

<success_criteria>
- types.ts FontFamily type has 7 variants (Inter, Roboto, Open Sans, Lato, Source Sans 3, Montserrat, Lora)
- ResumeStyleControls.tsx FONT_OPTIONS has 7 entries
- BuildResumeWorkflow.tsx ALLOWED_FONT_FAMILIES has 7 entries
- No Arial in any of the three locations
- `npm run build` or type-check passes with no errors
</success_criteria>

<output>
After completion, create `.planning/quick/42-i-only-see-four-fonts-in-dropdown-in-the/42-SUMMARY.md`
</output>
