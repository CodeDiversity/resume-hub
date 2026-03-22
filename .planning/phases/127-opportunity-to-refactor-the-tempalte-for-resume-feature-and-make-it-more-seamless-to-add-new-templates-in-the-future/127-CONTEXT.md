# Phase 127: opportunity to refactor the tempalte for resume feature and make it more seamless to add new templates in the future - Context

**Gathered:** 2026-03-22
**Status:** Ready for planning

<domain>
## Phase Boundary

Refactor resume template registration system to reduce friction when adding new templates. Currently requires editing 5+ files per new template. Target: single-point-of-registration with co-located metadata.

**Out of scope:** Cover letter templates (separate system, not part of this phase)

</domain>

<decisions>
## Implementation Decisions

### Registration Architecture
- **D-01:** TemplateDefinition objects co-located in each template folder (e.g., `templates/ClassicTemplate/definition.ts`)
- Each template folder contains: definition.ts, HtmlComponent, PdfComponent
- Central registry (`templateRegistry.ts`) imports and re-exports all TemplateDefinitions
- Adding a new template = create folder + add definition + import in registry

### PDF/HTML Coupling
- **D-02:** Every template requires both PDF and HTML variants — no optional variants
- Preview (HTML) and print (PDF) must stay in sync
- Missing HTML should throw error, not silently fallback

### TemplateGallery
- **D-03:** TemplateGallery dynamically renders from `templateDefinitions` array
- Remove hardcoded TEMPLATES array from TemplateGallery
- No separate gallery metadata — single source from registry

### File Structure
- **D-04:** Per-template folders with co-located definition
- Structure: `templates/{TemplateName}/{definition.ts, HtmlComponent.tsx}`
- PDF templates: `resume-pdf/templates/{TemplateName}/{definition.ts, PdfComponent.tsx}`
- Definition includes: id, name, description, renderPdf, renderHtml

### Shared/Client Boundary
- **D-05:** TemplateId type and ALLOWED_TEMPLATE_IDS remain in `shared/src/resume-template-config.ts`
- Server-side validation against ALLOWED_TEMPLATE_IDS preserved
- Client registry derives from same type — no separate type definition
- TemplateDefinition type itself lives in client (has FC<React.ReactElement> dependency)

### Migration Strategy
- **D-06:** Incremental one-by-one migration — Classic first, verify, repeat
- Each template migration is a checkpoint
- App remains functional throughout
- Old flat files remain until all migrated
- Delete old flat files only after full migration verified

### New Template Addition (post-refactor)
- **D-07:** Minimum steps to add new template:
  1. Create `templates/NewTemplate/` folder
  2. Add `definition.ts` with TemplateDefinition (id, name, description, renderPdf, renderHtml)
  3. Add `NewTemplateHtml.tsx` component
  4. Add `NewTemplatePdf.tsx` component
  5. Import definition in central registry file
- No longer need to edit: ALLOWED_TEMPLATE_IDS, templateRegistry, templateDefinitions, htmlTemplateRegistry, TemplateGallery separately

</decisions>

<canonical_refs>
## Canonical References

### Template Architecture
- `shared/src/resume-template-config.ts` — ALLOWED_TEMPLATE_IDS, TemplateId type, validation (stays, unchanged)
- `client/src/features/resumes/utils/templateRegistry.ts` — Central registry (will be refactored to re-export only)
- `client/src/features/resumes/components/build-resume/TemplateGallery.tsx` — Dynamic render from templateDefinitions

### Template Implementations (to be migrated)
- `client/src/features/resumes/components/templates/` — HTML template components (Classic, Modern, Minimal, TwoColumn, Executive, Bold)
- `client/src/features/resumes/components/resume-pdf/templates/` — PDF template components (Classic, Modern, Minimal, TwoColumn, Executive, Bold)

### Prior Context
- `.planning/phases/113-buildresumeworkflow-is-a-very-large-very-confusing-component-and-its-way-too-large-need-to-refactor-it-in-a-maintainable-best-practices-way/113-CONTEXT.md` — User values maintainability and best-practices approach
- `.planning/phases/110-modern-template-refinement/110-CONTEXT.md` — Template architecture patterns

### Type References
- `shared/src/resume-template-config.ts` — TemplateConfig, TemplateId, FontFamily types

</canonical_refs>

<codebase_context>
## Existing Code Insights

### Current Structure (pre-refactor)
```
shared/src/
  resume-template-config.ts     # ALLOWED_TEMPLATE_IDS, validation, types

client/src/features/resumes/
  utils/templateRegistry.ts    # templateRegistry, templateDefinitions, htmlTemplateRegistry
  components/
    templates/                 # Flat folder: ClassicHtml.tsx, ModernHtml.tsx, ...
    resume-pdf/templates/      # Flat folder: ClassicTemplate.tsx, ModernTemplate.tsx, ...
    build-resume/
      TemplateGallery.tsx      # Hardcoded TEMPLATES array
```

### Established Patterns
- TemplateProps interface used by all templates (header, bullets, sections, styling)
- ATS-compliance verified for TwoColumn, Executive, Bold templates
- StylingTokens for theme color and font family

### Integration Points
- Resume model references templateId
- BuildResumeWorkflow renders selected template
- PDF export uses templateRegistry to get PDF component
- Preview pane uses templateRegistry to get HTML component

### Reusable Assets (post-refactor)
- TemplateDefinition interface — self-describing metadata + components
- getTemplate(id) / getHtmlTemplate(id) / getPdfTemplate(id) utility functions

</codebase_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 127-opportunity-to-refactor-the-tempalte-for-resume-feature-and-make-it-more-seamless-to-add-new-templates-in-the-future*
*Context gathered: 2026-03-22*
