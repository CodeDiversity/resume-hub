# Phase 122: Application Integration - Context

**Gathered:** 2026-03-22
**Status:** Ready for planning

<domain>
## Phase Boundary

Users can link cover letter templates to applications — select when creating/editing, view in application list, and unlink. This closes APP-02, APP-03, and APP-04.

</domain>

<decisions>
## Implementation Decisions

### Cover Letter Selector Location
- **D-01:** Add cover letter selector to ApplicationForm dialog — alongside resume selector
- Mirrors existing resumeId pattern (ApplicationForm lines 158-172)
- Uses existing TemplateFormDialog pattern from Phase 121

### Detail View / Display
- **D-02:** Add "Cover Letter" column to ApplicationList showing template name or "None"
- No separate detail view needed — display linked template inline in list row
- Shows "(template name)" or empty state "—"

### Selector UX
- **D-03:** Dropdown shows "Name + Category" format: "Technical: Senior Engineer Cover"
- Template names are NOT unique per user (per Phase 120 D-06) — category disambiguates
- "No cover letter" as empty/placeholder option at top of dropdown

### Unlink Behavior
- **D-04:** Direct null assignment via "No cover letter" option — no confirmation dialog
- Setting coverLetterId to null is not destructive (reversible by re-selecting)
- Mirrors how optional resumeId works in the form

### Backend Changes Required
- **D-05:** Add coverLetterId field to CreateApplicationDto and UpdateApplicationDto (currently missing)
- ApplicationService must pass coverLetterId through to Prisma update

</decisions>

<canonical_refs>
## Canonical References

### Backend Contract
- `.planning/phases/120-data-model-backend-crud/120-CONTEXT.md` — Data model with coverLetterId on Application, template naming (D-06: names not unique per user)
- `server/prisma/schema.prisma` — Application model with coverLetterId field already present

### Frontend Patterns
- `.planning/phases/121-template-library-ui/121-CONTEXT.md` — TemplateFormDialog pattern, UI component decisions
- `client/src/features/applications/components/ApplicationForm.tsx` — Resume selector pattern to mirror
- `client/src/features/applications/components/ApplicationList.tsx` — Table structure for adding cover letter column

### RTK Query API
- `client/src/features/coverLetters/coverLetterTemplatesApi.ts` — Template query hooks available
- `client/src/features/applications/components/ApplicationForm.tsx` lines 158-172 — resume selector to copy pattern

### Requirements
- `.planning/REQUIREMENTS.md` — APP-02, APP-03, APP-04 requirements

</canonical_refs>

<codebase_context>
## Existing Code Insights

### Reusable Assets
- ApplicationForm.tsx: Existing form with resumeId selector — pattern to mirror for coverLetterId
- ApplicationList.tsx: Table with job/company/stage/resume columns — add cover letter column here
- coverLetterTemplatesApi.ts: useGetCoverLetterTemplatesQuery hook already exported

### Established Patterns
- Optional relations use "None" as placeholder text in UI
- resumeId selector: "No specific resume" as empty option (ApplicationForm line 165)
- Select dropdowns show name field from related entities

### Integration Points
- CreateApplicationDto / UpdateApplicationDto: add coverLetterId string? field
- ApplicationForm: add FormControl with Select for coverLetterTemplates
- ApplicationList: add TableCell showing linked template name or "—"

</codebase_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---
*Phase: 122-application-integration*
*Context gathered: 2026-03-22*
