# Phase 104: Job Form Integration - Context

**Gathered:** 2026-03-18
**Status:** Ready for planning

<domain>
## Phase Boundary

Integrate imported job data with JobForm (INT-01) and make extracted keywords available for resume tailoring (INT-02). This phase connects the Phase 102-103 import flow to the existing JobForm and establishes the keyword handoff to the resume build flow.

</domain>

<decisions>
## Implementation Decisions

### Post-import flow
- After JobImportModal saves a job, show success snackbar first ("Job imported successfully")
- Then open JobForm with the imported data pre-filled for final review
- User can add dateFound, jobUrl, or make additional edits before final save

### Post-save navigation
- After saving a job in JobForm (both import and manual entry), close the dialog
- Stay on Jobs page list view
- User can click the job again if they need to make more changes

### Keyword visibility
- **Claude's Discretion** - Implement appropriate UI to show keywords exist and provide access to resume tailoring
- Options considered: job card chips, job detail page, JobForm display, "Tailor Resume" button
- Keywords already stored in job record - focus on making them discoverable

### Extra JobForm fields
- dateFound: Default to today's date when pre-filling from import
- jobUrl: Leave empty when pre-filling from import
- User can edit both fields in JobForm after import

</decisions>

<specifics>
## Specific Ideas

- "After import saves, I want to see the job form with the data I imported so I can add the date I found it or make final tweaks"
- Keywords should be visible to remind users they can use them for tailoring resumes

</specifics>

## Existing Code Insights

### Reusable Assets
- `client/src/features/jobs/components/JobImportModal.tsx` — Already handles import flow, extraction, onSave callback
- `client/src/features/jobs/components/JobForm.tsx` — Existing job form with company, title, location, remoteStatus, jobDescription, jobUrl, dateFound
- `client/src/features/jobs/components/JobList.tsx` — Displays jobs, could show keyword chips
- `client/src/features/resumes/components/build-resume/TailoringPanel.tsx` — Receives job prop, shows keyword matching

### Established Patterns
- React Hook Form with Zod validation
- MUI Dialog for forms
- RTK Query for API calls (createJob, useJobsQuery)
- Job identified by id in query params for BuildResumePage (`?job=<id>`)

### Integration Points
- JobsPage: `handleImport` saves job via createJob, needs to then open JobForm
- JobForm: Takes `job` prop for pre-filling when editing
- BuildResumePage: Reads `?job=` query param to load job for tailoring
- Keywords stored in job record via `keywords` field in CreateJobDto

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 104-job-form-integration*
*Context gathered: 2026-03-18*