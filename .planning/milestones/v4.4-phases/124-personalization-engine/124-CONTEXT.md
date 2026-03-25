# Phase 124: Personalization Engine - Context

**Gathered:** 2026-03-22
**Status:** Ready for planning

<domain>
## Phase Boundary

Cover letter content supports dynamic placeholders ({{company}}, {{jobTitle}}, {{hiringManager}}) that substitute with application-specific values. This is a variable substitution utility — Phase 125 (Preview) and Phase 126 (PDF) consume this utility.

</domain>

<decisions>
## Implementation Decisions

### Substitution Engine Location
- **D-01:** Client-side utility function (e.g., `substitutePlaceholders(content, values)`)
- Placed in `client/src/features/coverLetters/utils/` directory
- Shared by Phase 125 (Preview) and Phase 126 (PDF) — single source of truth

### Placeholder Syntax
- **D-02:** Double-brace syntax: `{{company}}`, `{{jobTitle}}`, `{{hiringManager}}`
- Already established in STATE.md accumulated context

### Fallback Strategy
- **D-03:** If `company` or `jobTitle` is blank/missing → show raw placeholder text (e.g., `{{company}}`)
- If `hiringManager` is blank → fall back to "Hiring Manager" (per PER-03 requirement)
- Rationale: company/title blanks indicate incomplete application data; user should see the raw placeholder to identify the issue

### Hiring Manager Field Location
- **D-04:** Add `hiringManager` field to **Application** model (not Job model)
- Application-level because: same job could have different contacts for different applications
- Application already has `coverLetterId` relation — logical grouping

### Data Access Pattern
- **D-05:** Utility receives values as an object: `{company, jobTitle, hiringManager}`
- Calling code (preview/PDF) is responsible for extracting values from Application → Job relation
- Utility is stateless and pure — same content + same values = same output

### Substitution Targets
- **D-06:** Substitution applies to all content blocks: salutation, opening, body[], closing, signature
- Each block is a string — placeholders replaced via regex replacement across all strings

### Job Title Field Naming
- **D-07:** Placeholder is `{{jobTitle}}` but Job model field is `title`
- Downstream code (calling the utility) must map `Job.title` → `jobTitle` when building substitution values object

### Application Model Changes Required
- **D-08:** Add `hiringManager` string? field to Application model in Prisma schema
- Add to CreateApplicationDto and UpdateApplicationDto
- Optional field (nullable) — user may not know the hiring manager

### Error Handling
- **D-09:** Substitution handles gracefully: missing keys in values object → leave placeholder as-is
- Empty string values → treat as blank, apply fallback rules

</decisions>

<canonical_refs>
## Canonical References

### Backend Contract
- `server/prisma/schema.prisma` — Job model with `company` and `title` fields; Application model with coverLetterId
- `.planning/phases/120-data-model-backend-crud/120-CONTEXT.md` — Data model structure, content schema (D-03: salutation, opening, body[], closing, signature)

### Frontend Patterns
- `.planning/phases/121-template-library-ui/121-CONTEXT.md` — TemplateFormDialog, content structure
- `client/src/features/coverLetters/coverLetterTemplatesApi.ts` — RTK Query hooks available
- `client/src/features/coverLetters/types/coverLetter.d.ts` — CoverLetterContent type structure

### Requirements
- `.planning/REQUIREMENTS.md` — PER-01, PER-02, PER-03 requirements
- `.planning/STATE.md` — Accumulated context: double-brace placeholder syntax

### Downstream Phases
- `.planning/ROADMAP.md` — Phase 125 (Preview) and Phase 126 (PDF) consume this utility

</canonical_refs>

<codebase_context>
## Existing Code Insights

### Reusable Assets
- CoverLetterContent type: `{salutation, opening, body: string[], closing, signature}` — utility receives this structure
- Application → Job relation already exists via `jobId`
- RTK Query hooks for cover letter templates already available

### Established Patterns
- Placeholder syntax already decided: `{{company}}`, `{{jobTitle}}`, `{{hiringManager}}`
- PER-03: hiringManager fallback to "Hiring Manager"
- Content stored as structured JSON blocks (Phase 120 D-03)

### Integration Points
- Utility used by Phase 125 Preview modal
- Utility used by Phase 126 PDF generation
- New hiringManager field on Application requires DTO and Prisma schema updates

</codebase_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---
*Phase: 124-personalization-engine*
*Context gathered: 2026-03-22*
