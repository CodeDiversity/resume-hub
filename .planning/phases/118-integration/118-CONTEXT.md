# Phase 118: Integration - Context

**Gathered:** 2026-03-21
**Status:** Ready for planning

<domain>
## Phase Boundary

Register all new templates (Two-Column, Executive, Bold) across all registries, picker UI, and configuration. Verify full customization support (theme colors, font families). This is a wiring/integration phase — no new template implementations.

**Deliverables:**
1. TPL-23: All 3 templates in registries (templateRegistry.ts, templateDefinitions, htmlTemplateRegistry)
2. TPL-24: All 3 template IDs in ALLOWED_TEMPLATE_IDS
3. TPL-25: All 6 templates visible in visual picker
4. TPL-26: All 6 templates support theme colors and all 8 font families

**Note:** templateRegistry.ts already has all 6 templates registered (confirmed via codebase scan).
</domain>

<decisions>
## Implementation Decisions

### TPL-23: Registry Registration (ALREADY DONE)
- templateRegistry.ts — ✅ All 6 templates registered
- templateDefinitions — ✅ All 6 templates present
- htmlTemplateRegistry — ✅ All 6 templates present
- No additional work needed for TPL-23

### TPL-24: ALLOWED_TEMPLATE_IDS Update
- Add `executive` and `bold` to ALLOWED_TEMPLATE_IDS in `shared/src/resume-template-config.ts`
- Result: `['classic', 'modern', 'minimal', 'two-column', 'executive', 'bold']`

### TPL-25: Visual Picker — 6 Templates
- Layout: 2×3 grid on sm+ screens, 2×2 on xs screens
- Add Executive and Bold to TEMPLATES array in TemplateGallery.tsx
- Executive and Bold thumbnails use existing TemplatePreview component with their respective renderers
- All 6 templates visible simultaneously for easy comparison

### TPL-26: Font Family Support — Add Arial
- Add `Arial` to FONT_OPTIONS in ResumeStyleControls.tsx to match 8 fonts in ALLOWED_FONT_FAMILIES
- ResumeStyleControls.tsx FONT_OPTIONS becomes: `['Inter', 'Roboto', 'Open Sans', 'Lato', 'Source Sans 3', 'Montserrat', 'Lora', 'Arial']`

### Theme Color Support
- All 6 templates already use themeColor prop via TemplateProps
- ResumeStyleControls theme color picker applies to all templates
- No additional work needed

### Verification Approach
- Automated tests: Add test cases confirming Bold, Executive, and Two-Column templates render with different theme colors and font families
- Tests go in existing template test files or new integration test file

### Claude's Discretion
- Exact grid spacing and gap values in TemplateGallery (follow MUI Stack defaults)
- Test file location and naming convention
- Test assertions specifics (snapshot vs visual)
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Template Registration
- `client/src/features/resumes/utils/templateRegistry.ts` — Current registry state, all 6 templates already registered
- `shared/src/resume-template-config.ts` — ALLOWED_TEMPLATE_IDS needs update, ALLOWED_FONT_FAMILIES (8 fonts)
- `client/src/features/resumes/components/build-resume/types.ts` — TemplateId type definition

### UI Components
- `client/src/features/resumes/components/build-resume/TemplateGallery.tsx` — Needs Executive + Bold added
- `client/src/features/resumes/components/build-resume/ResumeStyleControls.tsx` — Needs Arial added to FONT_OPTIONS
- `client/src/features/resumes/components/build-resume/templatePreviewData.ts` — Sample data for previews

### Testing
- `client/src/features/resumes/components/resume-pdf/templates/__tests__/` — Existing template tests for reference
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- TemplatePreview component: Renders actual HTML template for thumbnails — already works for all template types
- TemplateGallery with Stack layout: Already responsive, just needs more items
- ResumeStyleControls: Theme color and font picker already generalized

### Registry Status (ALREADY DONE per codebase scan)
```
templateRegistry: ✅ classic, modern, minimal, two-column, executive, bold
templateDefinitions: ✅ all 6 present
htmlTemplateRegistry: ✅ all 6 present
ALLOWED_TEMPLATE_IDS: ❌ missing executive, bold
TemplateGallery: ❌ missing executive, bold
FONT_OPTIONS: ❌ missing Arial (7 of 8)
```

### Integration Points
- templateRegistry.ts exports to: workflowUtils.ts, TemplatePreview.tsx, template test files
- ALLOWED_TEMPLATE_IDS exports to: isValidTemplateId() validator used in resume creation endpoints
</code_context>

<deferred>
## Deferred Ideas
- None — this phase stays focused on integration wiring only
</deferred>

---
*Phase: 118-integration*
*Context gathered: 2026-03-21*
