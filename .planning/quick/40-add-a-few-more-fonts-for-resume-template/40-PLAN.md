---
phase: quick-40
plan: "40"
type: execute
wave: 1
depends_on: []
files_modified:
  - shared/src/resume-template-config.ts
  - client/src/features/resumes/utils/fontLoader.ts
autonomous: true
requirements: []

must_haves:
  truths:
    - "Users can select Montserrat font for resume templates"
    - "Montserrat works alongside existing fonts (Roboto, Open Sans, Lato, Arial, Inter, Source Sans 3, Lora)"
  artifacts:
    - path: "shared/src/resume-template-config.ts"
      provides: "ALLOWED_FONT_FAMILIES with Montserrat added"
      contains: "Montserrat"
    - path: "client/src/features/resumes/utils/fontLoader.ts"
      provides: "FONT_FAMILIES, Google Fonts URL, and PDF font registration for Montserrat"
      contains: "Montserrat"
---

<objective>
Add Montserrat to the allowed font families list for resume templates, giving users another ATS-safe, professional sans-serif option.
</objective>

<context>
@shared/src/resume-template-config.ts
@client/src/features/resumes/utils/fontLoader.ts
</context>

<tasks>

<task type="auto">
  <name>Add Montserrat to ALLOWED_FONT_FAMILIES and fontLoader</name>
  <files>shared/src/resume-template-config.ts, client/src/features/resumes/utils/fontLoader.ts</files>
  <action>
    **In shared/src/resume-template-config.ts:**
    - Add 'Montserrat' to ALLOWED_FONT_FAMILIES (now 8 fonts total)

    **In client/src/features/resumes/utils/fontLoader.ts:**
    - Add `montserrat: 'Montserrat'` to FONT_FAMILIES object
    - Add `family=Montserrat:wght@400;600;700` to GOOGLE_FONTS_URL
    - Register Montserrat PDF fonts using official Google Fonts repository (similar pattern to existing fonts)

    Montserrat is a clean, modern sans-serif with excellent ATS compatibility. It has a professional feel similar to Proxima Nova but is freely available.
  </action>
  <verify>
    <automated>grep -q "Montserrat" shared/src/resume-template-config.ts && grep -q "Montserrat" client/src/features/resumes/utils/fontLoader.ts && echo "PASS"</automated>
  </verify>
  <done>Montserrat is added to ALLOWED_FONT_FAMILIES (8 fonts total) and fully registered in fontLoader.ts</done>
</task>

</tasks>

<verification>
Run font-related tests to ensure no regressions:
- npm test -- --filter=fontLoader
- npm test -- --filter=builderSlice
</verification>

<success_criteria>
- ALLOWED_FONT_FAMILIES includes Montserrat as the 8th font
- Montserrat is registered for web (Google Fonts) and PDF generation
- All existing fonts (Roboto, Open Sans, Lato, Arial, Inter, Source Sans 3, Lora) remain working
</success_criteria>

<output>
After completion, create `.planning/quick/40-add-a-few-more-fonts-for-resume-template/40-SUMMARY.md`
</output>
