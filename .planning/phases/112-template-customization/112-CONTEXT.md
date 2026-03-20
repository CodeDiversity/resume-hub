# Phase 112: Template Customization - Context

**Gathered:** 2026-03-20
**Status:** Ready for planning

<domain>
## Phase Boundary

Users can personalize their resume templates and have those choices persist. Deliverables:
- Font family selection applies to PDF and HTML renders
- Section reordering via Up/Down buttons in Organize step
- Template selection, font, color, and section order auto-save to resume record
- All styling persists when user returns to resume

**TPL-03:** User can select font family from preset options (Inter, Roboto, Open Sans, Lato, Source Sans 3, Montserrat, Lora)
**TPL-04:** User can reorder resume sections via Up/Down buttons in the builder
**TPL-05:** Template selection and customization persists across resume sessions

</domain>

<decisions>
## Implementation Decisions

### Section Reordering UI
- **Keep Up/Down buttons** — do NOT add drag-and-drop
- OrganizeSectionsStep already has working Up/Down button reordering
- Drag-and-drop is over-engineering for ~5 sections
- Quick task 37 already added Work History default ordering

### Styling Persistence
- **Persist Template + Font + Color + Section order** to resume record
- **Auto-save on every change** — no explicit Save button needed
- Changes save immediately when user modifies font, color, or section order
- User returns to same template, font, color, and section order they last used

### Font Application
- **fontFamily is already wired** — just verify it works end-to-end
- fontFamily flows through: Redux builderSlice → ResumeStyleControls → templates
- PDF and HTML renders receive fontFamily prop
- Task: Verify all templates (PDF: ModernTemplate, ClassicTemplate, MinimalTemplate; HTML: ModernHtml, ClassicHtml, MinimalHtml) correctly apply fontFamily

### Section Order Persistence
- Section order stored in ResumeBuilderDraft.sections as `order` field on each ResumeSectionNode
- `sections/reorder` action already exists in builderSlice (from: number, to: number)
- Sections persist as part of full draft auto-save

</decisions>

<codebase_context>
## Existing Code Insights

### Reusable Assets
- `ResumeStyleControls.tsx` — already has font dropdown (FONT_OPTIONS with 7 fonts) and color swatches
- `OrganizeSectionsStep.tsx` — already has Up/Down buttons and visibility toggle
- `builderSlice.ts` — has `setFontFamily`, `setThemeColor`, `setTemplate`, `setSections` actions
- `useResumeBuilderDraft.ts` — manages draft state and auto-save
- `ResumeBuilderStyling` type: `{ templateId, themeColor, fontFamily }`

### Established Patterns
- Auto-save via `useResumeBuilderDraft` hook
- Styling stored in `builderSlice.styling`
- Sections stored in `builderSlice.sections` as array of `ResumeSectionNode`
- Quick task 37: Work History defaults to top via initial section ordering

### Integration Points
- `ReviewExportStep.tsx` — uses ResumeStyleControls for font/color selection
- TemplateGallery in ReviewExportStep — for template selection
- ResumeBuilderDraft.sections → passed to PDF/HTML template renders
- fontFamily prop flows to template components (needs verification)

</codebase_context>

<specifics>
## Specific Ideas

- User wants the same template/font/color/section order to "stick" when they return to a resume
- Quick task 42 fixed the font dropdown to show 7 fonts instead of 4
- Quick task 37 already set default section ordering (Work History first)
- The 7 available fonts: Inter, Roboto, Open Sans, Lato, Source Sans 3, Montserrat, Lora

</specifics>

<deferred>
## Deferred Ideas

- None — discussion stayed within TPL-03, TPL-04, TPL-05 scope

</deferred>

---

*Phase: 112-template-customization*
*Context gathered: 2026-03-20*
