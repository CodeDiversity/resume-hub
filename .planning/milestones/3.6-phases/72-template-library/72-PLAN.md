---
phase: 72-template-library
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - client/package.json
  - client/src/features/resumes/utils/templateRegistry.ts
  - client/src/features/resumes/utils/templateRegistry.test.ts
  - client/src/features/resumes/components/resume-pdf/utils/tailwind.ts
  - client/src/features/resumes/components/resume-pdf/shared/PDFHeader.tsx
  - client/src/features/resumes/components/resume-pdf/shared/PDFSection.tsx
  - client/src/features/resumes/components/resume-pdf/shared/PDFBulletList.tsx
  - client/src/features/resumes/components/resume-pdf/templates/ClassicTemplate.tsx
  - client/src/features/resumes/components/resume-pdf/templates/ModernTemplate.tsx
  - client/src/features/resumes/components/resume-pdf/templates/MinimalTemplate.tsx
  - client/src/features/resumes/components/ResumePDF.tsx
autonomous: true
requirements: [TPL-03, TPL-04, TPL-05, TPL-06, TPL-07]
must_haves:
  truths:
    - "Three distinct resume templates (Classic, Modern, Minimal) are available."
    - "Templates adapt to user-selected theme color for accents."
    - "Templates render using the selected ATS-safe font family."
    - "The Template Registry correctly maps IDs to component implementations."
    - "All layouts remain single-column for ATS compatibility."
  artifacts:
    - path: "client/src/features/resumes/utils/templateRegistry.ts"
      provides: "Template mapping and selection logic"
    - path: "client/src/features/resumes/utils/templateRegistry.test.ts"
      provides: "Unit tests for registry logic"
    - path: "client/src/features/resumes/components/resume-pdf/utils/tailwind.ts"
      provides: "Global Tailwind configuration and font registration helper"
    - path: "client/src/features/resumes/components/resume-pdf/templates/ClassicTemplate.tsx"
      provides: "Traditional ATS-friendly layout"
  key_links:
    - from: "client/src/features/resumes/components/ResumePDF.tsx"
      to: "client/src/features/resumes/utils/templateRegistry.ts"
      via: "getTemplate function"
    - from: "client/src/features/resumes/components/resume-pdf/utils/tailwind.ts"
      to: "@react-pdf/renderer"
      via: "Font.register"
---

<objective>
Implement a robust Template Library for resumes, including a centralized registry, shared PDF components styled with Tailwind, and three core templates: Classic, Modern, and Minimal.
Ensure centralized font registration and consistent single-column layout.
</objective>

<execution_context>
- Use react-pdf-tailwind for utility-first styling in PDFs.
- Use react-pdf-tailwind v2 for Tailwind v3 or v3 for v4 (Check version after install).
- Ensure all layouts remain single-column for ATS compatibility.
- Centralize font registration in `client/src/features/resumes/components/resume-pdf/utils/tailwind.ts`.
</execution_context>

<context>
@.planning/phases/72-CONTEXT.md
@.planning/phases/72-template-library/72-RESEARCH.md
@client/src/features/resumes/components/ResumePDF.tsx
</context>

<tasks>

<task type="auto">
  <name>Task 1: Setup Dependencies and Font Registration</name>
  <files>client/package.json, client/src/features/resumes/components/resume-pdf/utils/tailwind.ts</files>
  <action>
    1. Install `react-pdf-tailwind` and `tinycolor2` in the client directory.
    2. Create `client/src/features/resumes/components/resume-pdf/utils/tailwind.ts`.
    3. In `tailwind.ts`, implement centralized font registration using `@react-pdf/renderer` `Font.register` for ATS-safe fonts (Roboto, Helvetica, Times-Roman).
    4. Export a common `createTw` configuration helper that downstream templates can use.
  </action>
  <verify>
    <automated>npm list --prefix client react-pdf-tailwind tinycolor2 && test -f client/src/features/resumes/components/resume-pdf/utils/tailwind.ts</automated>
  </verify>
  <done>Dependencies installed, directory structure created, and fonts registered.</done>
</task>

<task type="auto">
  <name>Task 2: Implement Template Registry and Tests</name>
  <files>client/src/features/resumes/utils/templateRegistry.ts, client/src/features/resumes/utils/templateRegistry.test.ts</files>
  <action>
    1. Create `client/src/features/resumes/utils/templateRegistry.ts` as a map of ID to Component (Classic, Modern, Minimal).
    2. Implement `getTemplate(id)` with a fallback to `classic`.
    3. Create `client/src/features/resumes/utils/templateRegistry.test.ts` to test registry mapping and fallback logic.
  </action>
  <verify>
    <automated>npm run test --prefix client -- src/features/resumes/utils/templateRegistry.test.ts --run</automated>
  </verify>
  <done>Registry implemented and unit-tested.</done>
</task>

<task type="auto">
  <name>Task 3: Refactor Shared PDF Components</name>
  <files>client/src/features/resumes/components/resume-pdf/shared/PDFHeader.tsx, client/src/features/resumes/components/resume-pdf/shared/PDFSection.tsx, client/src/features/resumes/components/resume-pdf/shared/PDFBulletList.tsx</files>
  <action>
    Refactor existing PDF logic into reusable components that accept `tw` (from react-pdf-tailwind) and `themeColor` props.
    - PDFHeader: Handles contact info and name.
    - PDFSection: Handles section title (with color accent) and spacing.
    - PDFBulletList: Standardizes bullet rendering across all sections.
    Use `tw` for layout and inline `style` for `themeColor` accents.
  </action>
  <verify>
    <automated>test -f client/src/features/resumes/components/resume-pdf/shared/PDFHeader.tsx && test -f client/src/features/resumes/components/resume-pdf/shared/PDFSection.tsx && test -f client/src/features/resumes/components/resume-pdf/shared/PDFBulletList.tsx</automated>
  </verify>
  <done>Shared components refactored with Tailwind and themeColor support.</done>
</task>

<task type="auto">
  <name>Task 4: Implement Classic Template (Single-Column)</name>
  <files>client/src/features/resumes/components/resume-pdf/templates/ClassicTemplate.tsx</files>
  <action>
    Implement ClassicTemplate: Traditional, top-down ATS layout. Single-column only. Use `tailwind.ts` for styling.
  </action>
  <verify>
    <automated>test -f client/src/features/resumes/components/resume-pdf/templates/ClassicTemplate.tsx</automated>
  </verify>
  <done>Classic template implemented.</done>
</task>

<task type="auto">
  <name>Task 5: Implement Modern Template (Single-Column)</name>
  <files>client/src/features/resumes/components/resume-pdf/templates/ModernTemplate.tsx</files>
  <action>
    Implement ModernTemplate: Bold single-column, horizontal dividers, emphasized typography. No sidebars. Use `tailwind.ts` for styling.
  </action>
  <verify>
    <automated>test -f client/src/features/resumes/components/resume-pdf/templates/ModernTemplate.tsx</automated>
  </verify>
  <done>Modern template implemented.</done>
</task>

<task type="auto">
  <name>Task 6: Implement Minimal Template (Single-Column)</name>
  <files>client/src/features/resumes/components/resume-pdf/templates/MinimalTemplate.tsx</files>
  <action>
    Implement MinimalTemplate: Clean single-column, left-aligned section labels, indented content. No sidebars. Use `tailwind.ts` for styling.
  </action>
  <verify>
    <automated>test -f client/src/features/resumes/components/resume-pdf/templates/MinimalTemplate.tsx</automated>
  </verify>
  <done>Minimal template implemented.</done>
</task>

<task type="auto">
  <name>Task 7: Integrate Registry into ResumePDF</name>
  <files>client/src/features/resumes/components/ResumePDF.tsx</files>
  <action>
    Update ResumePDF.tsx to:
    1. Receive `templateId`, `themeColor`, and `fontFamily` as props.
    2. Use `getTemplate(templateId)` from the registry.
    3. Pass necessary data and styles to the selected template component.
  </action>
  <verify>
    <automated>grep -q "getTemplate" client/src/features/resumes/components/ResumePDF.tsx</automated>
  </verify>
  <done>ResumePDF component integrated with Template Registry.</done>
</task>

</tasks>

<success_criteria>
- Three templates (Classic, Modern, Minimal) selectable and render with correct styling.
- Theme color and selected font family are applied globally.
- All layouts are strictly single-column for ATS compatibility.
- Registry mapping and fallback logic covered by unit tests.
</success_criteria>

<output>
After completion, create `.planning/phases/72-template-library/72-01-SUMMARY.md`
</output>
