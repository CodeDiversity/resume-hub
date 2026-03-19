---
phase: quick-38
plan: "38"
type: execute
wave: 1
depends_on: []
files_modified:
  - shared/src/resume-template-config.ts
autonomous: true
requirements: []

must_haves:
  truths:
    - "Users can select Inter, Source Sans 3, and Lora fonts for resume templates"
    - "New fonts work alongside existing fonts (Roboto, Open Sans, Lato, Arial)"
  artifacts:
    - path: "shared/src/resume-template-config.ts"
      provides: "ALLOWED_FONT_FAMILIES with 7 fonts"
      contains: "Inter"
      contains: "Source Sans 3"
      contains: "Lora"
---

<objective>
Add 3 more ATS-safe fonts (Inter, Source Sans 3, Lora) to the allowed font families list so users can select them in resume templates.
</objective>

<context>
@shared/src/resume-template-config.ts
@client/src/features/resumes/utils/fontLoader.ts
@client/src/features/resumes/utils/fontLoader.test.ts
</context>

<tasks>

<task type="auto">
  <name>Add Inter, Source Sans 3, and Lora to ALLOWED_FONT_FAMILIES</name>
  <files>shared/src/resume-template-config.ts</files>
  <action>
    Update ALLOWED_FONT_FAMILIES from:
      ['Roboto', 'Open Sans', 'Lato', 'Arial']
    To:
      ['Roboto', 'Open Sans', 'Lato', 'Arial', 'Inter', 'Source Sans 3', 'Lora']

    These 3 fonts are already fully registered in fontLoader.ts (Inter, SourceSans3, Lora) and are ATS-safe.
    - Inter: clean, modern sans-serif (popular for tech resumes)
    - Source Sans 3: highly readable, professional sans-serif
    - Lora: elegant serif (good for creative/management roles)

    Keep Arial for backward compatibility with existing resumes.
  </action>
  <verify>
    <automated>grep -q "Inter" shared/src/resume-template-config.ts && grep -q "Source Sans 3" shared/src/resume-template-config.ts && grep -q "Lora" shared/src/resume-template-config.ts && echo "PASS"</automated>
  </verify>
  <done>ALLOWED_FONT_FAMILIES includes Inter, Source Sans 3, and Lora alongside existing fonts</done>
</task>

</tasks>

<verification>
Run the resume-related tests to ensure no regressions:
- npm test -- --filter=fontLoader
- npm test -- --filter=builderSlice
</verification>

<success_criteria>
- ALLOWED_FONT_FAMILIES in resume-template-config.ts includes 7 fonts total
- Inter, Source Sans 3, Lora are now selectable via the fontFamily enum
- Existing fonts (Roboto, Open Sans, Lato, Arial) remain working
</success_criteria>

<output>
After completion, create `.planning/quick/38-add-a-few-more-fonts-for-resume-template/38-SUMMARY.md`
</output>
