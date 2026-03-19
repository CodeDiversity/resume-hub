# Feature 97: Resume Templates - Context

**Gathered:** 2026-03-19
**Status:** Ready for planning

<domain>
## Phase Boundary

Fix visual issues in existing 3 templates (Classic, Modern, Minimal) and add a developer-focused 4th template. Ensure PDF export consistency across all templates.

**Scope:**
- Fix Classic: remove "Resume" eyebrow label
- Fix Modern: remove "Resume Snapshot", replace gradient header with solid color (PDF fix)
- Fix Minimal: remove "Selected Profile" label
- Add Developer template: GitHub prominence in header, category-grouped skills, integrated projects section, Modern tech feel
- Verify PDF export for all 4 templates
- Add 4th template to picker UI (modal with previews)

**Out of scope:**
- Executive and Academic templates (deferred to Horizon 2)
- Changes to existing template content structure (bullets, sections, ordering)

</domain>

<decisions>
## Implementation Decisions

### Developer Template Design
- **GitHub placement:** Header prominence — GitHub URL in header alongside email/phone, equal billing
- **Skills display:** Category groups — Languages, Frameworks, Infrastructure, Tools (text-based, comma-separated, ATS-friendly)
- **OSS section:** Integrated into Projects — each project shows GitHub URL if applicable
- **Template feel:** Modern tech — same structure as Modern template with contemporary styling

### Modern Template Header Fix
- **Fix:** Replace gradient with solid color block using themeColor
- **Rationale:** Gradient rendering in PDF is unreliable; solid color is PDF-safe and maintains modern feel
- **Claude's discretion:** Solid color block approach

### Template Picker UX
- **Approach:** Modal with previews — clicking template name opens modal showing all 4 templates as full-size rendered previews
- **Rationale:** Keeps builder UI clean while allowing full-size preview when choosing
- **Claude's discretion:** Modal approach

### Eyebrow Labels
- **Decision:** Remove ALL eyebrow labels across all templates
- **Rationale:** Labels ("Resume", "Resume Snapshot", "Selected Profile") are confusing artifacts with no value
- **Result:** Headers show only name, title, and contact info

### PDF Export
- **Requirement:** All 4 templates must export consistently to PDF
- **Focus:** Modern template gradient fix is the main PDF concern

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `ClassicHtml.tsx`, `ModernHtml.tsx`, `MinimalHtml.tsx` — existing template components at `client/src/features/resumes/components/templates/`
- `templateRegistry.ts` — likely manages template registration/picker
- `resolveTemplateHeader()` — shared header resolution used by all templates
- `formatDate()` utility — already used in all templates

### Established Patterns
- All templates use inline style objects (not Tailwind classes for styling)
- Section rendering via `visibleSections` map + `sectionBullets`
- Skills grouped by category in Classic and Minimal (Modern uses pills)
- Work history shows: title, company, date range, bullets

### Integration Points
- Template picker UI in `BuildResumePage.tsx` or `BuildResumeWorkflow.tsx`
- PDF export via `ResumePDF.tsx` (uses templates to render)
- Route: `/build-resume` with template selection step

</code_context>

<specifics>
## Specific Ideas

- "Some templates don't look so good today" — general visual polish needed
- Developer template should feel like the Modern template but adapted for dev audience
- GitHub should be a first-class citizen in the Developer template header

</specifics>

<deferred>
## Deferred Ideas

- Executive template — Horizon 2, after user data confirms need
- Academic template — Horizon 2, edge case for developer-focused product
- The existing v4.1 GSD phase "97-phone-format-validation" is unrelated infrastructure work

</deferred>

---

*Feature: 97-resume-templates*
*Context gathered: 2026-03-19*
