# Phase 102: Core Job Import - Context

**Gathered:** 2026-03-17
**Status:** Ready for planning

<domain>
## Phase Boundary

Users can paste a job description and have structured fields extracted using deterministic parsing, with review UI before saving. This is the core import functionality — AI-assisted extraction comes in Phase 103.

</domain>

<decisions>
## Implementation Decisions

### Import Entry Point
- "Import from Description" button on Jobs page
- Opens a modal with a textarea for pasting job description
- User pastes text, clicks "Extract", sees review form

### Review UI Design
- Modal with editable form
- Shows extracted fields in a form where user can edit before saving
- Original text preserved below the form for reference
- User clicks "Save Job" to create the job record

### Confidence Display
- Color-coded badges next to each extracted field
- Green = High confidence, Yellow = Medium, Red = Low
- Low confidence fields default to empty string (QUAL-03)

### Extraction Scope
- Core fields only: job title, company name, location, remote status (ONSITE/HYBRID/REMOTE)
- Do NOT extract salary range or job type in this phase (defer to v2)
- Keywords/skills extraction uses existing `extractKeywords()` from ParserService

### Claude's Discretion
- Exact regex patterns for field extraction
- Specific colors for confidence badges (use MUI Chip variants)
- Modal exact dimensions and layout
- Loading state during extraction

</decisions>

<specifics>
## Specific Ideas

- "Import from Description" should be prominent on the Jobs page
- User should see the original pasted text while editing extracted fields
- Confidence badges should be visible but not intrusive

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `JobForm.tsx` - Existing job form with company, title, location, remoteStatus fields
- `ParserService.extractKeywords()` - Already extracts keywords from text
- `MUI Dialog` - Already used for JobForm
- `RemoteStatus` type: 'REMOTE' | 'HYBRID' | 'ONSITE'

### Established Patterns
- React Hook Form with Zod validation
- MUI Dialog for forms
- Zod schemas in `shared/src/forms/`
- RTK Query for API calls

### Integration Points
- Jobs page: `client/src/features/jobs/components/JobList.tsx`
- JobForm: `client/src/features/jobs/components/JobForm.tsx`
- ParserService: `server/src/parser/parser.service.ts`

</code_context>

<deferred>
## Deferred Ideas

- Salary range extraction — Phase 103 or later (too variable in format)
- Job type (full-time/part-time/contract) — Later phase
- URL import — v2 (JIMP-10)
- Combined Import + Apply flow — v2 (JIMP-11)

</deferred>

---

*Phase: 102-core-job-import*
*Context gathered: 2026-03-17*
