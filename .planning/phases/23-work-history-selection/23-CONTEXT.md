# Phase 23: Work History Selection - Context

**Gathered:** 2026-03-02
**Status:** Ready for planning

<domain>
## Phase Boundary

Work History bullets integrate into the Resume Builder Experience section. Users can select which jobs and bullets to include. Selected bullets persist with the resume. Section reordering and PDF rendering are separate phases.

</domain>

<decisions>
## Implementation Decisions

### Section Integration
- Work History merges into the existing Experience section (replaces JBA-based Experience)
- Work history bullets appear in the same unified list as JBA bullets
- All work history entries are available for selection
- No fallback to JBA - if no work history exists, show "add work history" prompt
- Duplicate detection: warn user if same bullet ID exists in both Work History and JBA

### Selection UI (Accordion)
- Accordion-style UI with nested checkboxes
- Click job header to expand/collapse
- Job header shows: checkbox, company name, job title, dates, bullet count badge
- Each bullet shows text only (truncated if long)
- Job-level checkbox toggles all bullets; individual bullets can override
- Jobs ordered by most recent first
- Full header style - all info visible in collapsed state
- If no work history: show message with link to add work history

### Data Persistence
- Store bullet IDs in existing `selectedBullets` field (same as JBA bullets)
- Runtime lookup to determine which job each selected bullet belongs to
- If user deletes Work History entry with selected bullets: keep bullet IDs but show warning when editing resume

### Default Selection Behavior
- Pre-select all work history bullets when creating a new resume
- Only pre-select for new resumes - preserve existing selections when editing
- If no work history exists: show inline option to add work history without leaving Resume Builder

</decisions>

<specifics>
## Specific Ideas

- "Combine work history and JBA bullets into one seamless Experience section"
- Warning should appear as alert when editing resume with orphaned bullets

</specifics>

@## Existing Code Insights

### Reusable Assets
- `ResumeBuilder.tsx` - Existing section management with drag-drop and visibility toggles
- `BulletSelector.tsx` - Existing component for bullet selection with job filtering
- `@dnd-kit` - Already used for section reordering
- MUI components - Accordion, Checkbox, Paper already in use

### Established Patterns
- `selectedBullets` array in resume stores bullet IDs
- Sections have title, bulletIds array, visible toggle
- Bullets filtered by jobId in BulletSelector

### Integration Points
- WorkHistoryService.findAll() provides jobs with linked bullets
- Resume schema already has selectedBullets and sections fields
- BulletSelector accepts bullets, selectedIds, onSelectionChange props

</code_context>

<deferred>
## Deferred Ideas

- Drag-drop reordering of work history entries within the selector (Phase 24)
- PDF rendering of Work History section (Phase 25)
- Pre-select bullets based on Job Description analysis (v3.0)

</deferred>

---

*Phase: 23-work-history-selection*
*Context gathered: 2026-03-02*
