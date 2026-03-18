# Phase 104: Job Form Integration - Research

**Researched:** 2026-03-18
**Domain:** React/TypeScript frontend integration, MUI dialog flows, RTK Query mutations
**Confidence:** HIGH

## Summary

This phase connects the Phase 102-103 job import flow to the existing JobForm and makes extracted keywords available for resume tailoring. The core integration is straightforward: modify JobsPage to open JobForm with imported data after save, and add UI to surface keywords for resume tailoring. Keywords are already stored and functional at the data level - this phase focuses on the UI/UX layer.

**Primary recommendation:** Modify JobsPage to chain import save -> snackbar -> open JobForm with pre-filled data, and add keyword visibility in JobCard or as a "Tailor Resume" action.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- After JobImportModal saves a job, show success snackbar first ("Job imported successfully")
- Then open JobForm with the imported data pre-filled for final review
- User can add dateFound, jobUrl, or make additional edits before final save
- After saving a job in JobForm (both import and manual entry), close the dialog
- Stay on Jobs page list view
- User can click the job again if they need to make more changes

### Claude's Discretion
- Keywords visibility: Implement appropriate UI to show keywords exist and provide access to resume tailoring
- Options considered: job card chips, job detail page, JobForm display, "Tailor Resume" button
- Keywords already stored in job record - focus on making them discoverable

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| INT-01 | Imported job data prefills the JobForm for review | JobForm already accepts `job` prop for pre-filling; JobsPage needs to pass imported data as `job` prop after save |
| INT-02 | Extracted keywords are available for resume tailoring | Keywords stored in job.keywords; BuildResumeWorkflow already uses them for TailoringPanel; need UI to surface this capability |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | 19.2.0 | UI framework | Core React |
| React Hook Form | 7.71.2 | Form state management | Already in use in JobForm and JobImportModal |
| @mui/material | 7.3.8 | UI components | Dialog, TextField, Chip, Button |
| @reduxjs/toolkit | 2.11.2 | RTK Query for API | Already in use for jobsApi |

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest  (from package.json scripts: "test", "test:run") |
| Config file | client/vitest.config.ts |
| Quick run command | `npm run test:run` |
| Full suite command | `npm run test` |

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/jobs/
├── components/
│   ├── JobForm.tsx          # Existing - accepts job prop for pre-fill
│   ├── JobImportModal.tsx   # Existing - onSave callback
│   ├── JobCard.tsx          # Existing - display jobs, add keyword chips
│   └── JobList.tsx          # Existing - grid of job cards
├── jobsApi.ts               # Existing - RTK Query hooks
└── pages/
    └── JobsPage.tsx        # Modify - chain import -> snackbar -> JobForm
```

### Pattern 1: Form Pre-fill via job Prop
**What:** JobForm accepts optional `job` prop. When provided, form pre-fills with job data.
**When to use:** Editing existing jobs or pre-filling from import
**Example:**
```typescript
// From JobForm.tsx lines 61-85
useEffect(() => {
  if (open) {
    if (job) {
      reset({
        company: job.company,
        title: job.title,
        location: job.location || '',
        remoteStatus: job.remoteStatus,
        jobDescription: job.jobDescription || '',
        jobUrl: job.jobUrl || '',
        dateFound: job.dateFound || '',
      });
    } else {
      reset({ /* defaults */ });
    }
  }
}, [job, open, reset]);
```

### Pattern 2: RTK Query Mutation with Callback
**What:** Use createJob mutation, await .unwrap(), then trigger next UI action
**When to use:** Chained operations (save -> snackbar -> open form)
**Example:**
```typescript
// Current JobsPage handleImport (lines 66-74)
const handleImport = async (jobData: CreateJobDto) => {
  try {
    await createJob(jobData).unwrap();
    dispatch(showSnackbar({ message: 'Job imported successfully', severity: 'success' }));
    setImportModalOpen(false);
  } catch {
    dispatch(showSnackbar({ message: 'Failed to import job', severity: 'error' }));
  }
};
```

### Pattern 3: Keyword Chips on Job Cards
**What:** Display keywords as MUI Chips on JobCard for visibility
**When to use:** Make keywords discoverable without navigating away
**Example:**
```typescript
// Add to JobCard.tsx after job description display
{job.keywords && job.keywords.length > 0 && (
  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
    {job.keywords.slice(0, 5).map((kw, idx) => (
      <Chip key={idx} label={kw.text} size="small" variant="outlined" />
    ))}
    {job.keywords.length > 5 && (
      <Chip label={`+${job.keywords.length - 5}`} size="small" />
    )}
  </Box>
)}
```

### Anti-Patterns to Avoid
- **Don't add duplicate job prop handling**: JobForm already has useEffect for pre-fill; just pass the data correctly
- **Don't re-fetch job after import**: Import returns the full job object; use it directly
- **Don't forget to set dateFound**: Default to today's date when pre-filling from import
- **Don't leave jobUrl populated from import**: CONTEXT.md specifies leave empty when pre-filling from import

## Common Pitfalls

### Pitfall 1: Race Condition in Mutation Chain
**What goes wrong:** If user closes modal before async createJob completes, state can become inconsistent
**Why it happens:** Mutation is async but UI doesn't wait properly
**How to avoid:** Always await .unwrap() before triggering next action; disable buttons during pending state
**Warning signs:** "Job imported but form didn't open", duplicate jobs on refresh

### Pitfall 2: Form Reset on Job Change
**What goes wrong:** JobForm's useEffect may not reset properly if job prop changes while form is open
**Why it happens:** useEffect depends on [job, open, reset]; if job changes but open stays true, effect runs but may not clear previous values
**How to avoid:** JobForm already handles this correctly - just ensure JobsPage sets job before opening form

### Pitfall 3: Missing dateFound on Import Pre-fill
**What goes wrong:** dateFound field missing when pre-filling from import, validation fails
**Why it happens:** JobImportModal doesn't provide dateFound, JobForm defaults to today only when job is null
**How to avoid:** Pass a default dateFound when creating the job object for pre-fill

## Code Examples

### INT-01: Pre-fill JobForm from Import

**JobsPage.tsx - Modified handleImport:**
```typescript
const handleImport = async (jobData: CreateJobDto) => {
  try {
    const savedJob = await createJob(jobData).unwrap();
    dispatch(showSnackbar({ message: 'Job imported successfully', severity: 'success' }));
    setImportModalOpen(false);
    // Pre-fill JobForm with imported data
    setEditingJob(savedJob);
    setFormOpen(true);
  } catch {
    dispatch(showSnackbar({ message: 'Failed to import job', severity: 'error' }));
  }
};
```

**JobsPage.tsx - Modify handleSubmit for post-save behavior:**
```typescript
const handleSubmit = async (data: CreateJobDto | UpdateJobDto) => {
  try {
    if (editingJob) {
      await updateJob({ id: editingJob.id, data }).unwrap();
      dispatch(showSnackbar({ message: 'Job updated successfully', severity: 'success' }));
    } else {
      await createJob(data as CreateJobDto).unwrap();
      dispatch(showSnackbar({ message: 'Job created successfully', severity: 'success' }));
    }
    setFormOpen(false);
    setEditingJob(null);  // Clear for next time
  } catch {
    dispatch(showSnackbar({ message: editingJob ? 'Failed to update job' : 'Failed to create job', severity: 'error' }));
  }
};
```

### INT-02: Keyword Visibility in JobCard

**JobCard.tsx - Add keyword chips section:**
```typescript
// Add after job.description display, before CardActions
{job.keywords && job.keywords.length > 0 && (
  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1.5 }}>
    {job.keywords.slice(0, 5).map((kw, idx) => (
      <Chip
        key={idx}
        label={kw.text}
        size="small"
        variant="outlined"
        sx={{ fontSize: '0.7rem' }}
      />
    ))}
    {job.keywords.length > 5 && (
      <Chip
        label={`+${job.keywords.length - 5} more`}
        size="small"
        variant="outlined"
        sx={{ fontSize: '0.7rem', fontStyle: 'italic' }}
      />
    )}
  </Box>
)}
```

### Alternative: "Tailor Resume" Button on JobCard

**JobCard.tsx - Add action button:**
```typescript
import { useNavigate } from 'react-router-dom';

// Add in CardActions
<Button
  size="small"
  startIcon={<BoltIcon />}
  onClick={() => navigate(`/build-resume?job=${job.id}`)}
>
  Tailor Resume
</Button>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Manual job entry only | JobImportModal added in Phase 102 | Phase 102 | Users can paste JD and auto-extract fields |
| Import saves directly to list | Import -> JobForm review -> save | This phase (104) | Better data quality with review step |
| Keywords hidden in database | Keywords used in TailoringPanel | Phase 102 | Resume tailoring gets keyword matching |
| No keyword visibility | JobCard shows keyword chips | This phase (104) | Users see what keywords exist |

**Deprecated/outdated:**
- Direct JobForm open from JobsPage without pre-fill - now replaced with import flow

## Open Questions

1. **Keyword Display Preference**
   - What we know: JobCard can show chips, or JobCard can have "Tailor Resume" button
   - What's unclear: Which approach users will find more discoverable
   - Recommendation: Implement keyword chips on JobCard (low effort, high visibility), can iterate later

2. **Should dateFound be saved with import?**
   - What we know: CONTEXT.md says default to today when pre-filling in JobForm
   - What's unclear: Should dateFound be set when job is first saved in createJob, or only in JobForm pre-fill?
   - Recommendation: Set in JobForm pre-fill (today's date), not in createJob - gives user chance to adjust

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest |
| Config file | client/vitest.config.ts |
| Quick run command | `npm run test:run` |
| Full suite command | `npm run test` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| INT-01 | Import pre-fills JobForm | Integration | `npm run test:run -- JobsPage.test.tsx` | Needs creation |
| INT-02 | Keywords visible on job cards | Unit | `npm run test:run -- JobCard.test.tsx` | Needs creation |

### Wave 0 Gaps
- [ ] `client/src/features/jobs/components/__tests__/JobsPage.import-integration.test.tsx` — covers INT-01
- [ ] `client/src/features/jobs/components/__tests__/JobCard.keywords.test.tsx` — covers INT-02
- Existing test infrastructure: vitest configured, @testing-library/react available

*(If no gaps: "None — existing test infrastructure covers all phase requirements")*

## Sources

### Primary (HIGH confidence)
- client/src/features/jobs/components/JobForm.tsx — verified job prop pre-fill mechanism
- client/src/features/jobs/components/JobImportModal.tsx — verified onSave callback signature
- client/src/pages/JobsPage.tsx — verified current handleImport implementation
- client/src/services/jobs.ts — verified Job and CreateJobDto types with keywords field
- client/src/features/resumes/components/build-resume/TailoringPanel.tsx — verified job.keywords usage
- client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx — verified job ID from draft.metadata.jobId

### Secondary (MEDIUM confidence)
- Phase 102-103 context in STATE.md — verified existing patterns
- Package.json test scripts — verified vitest usage

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All libraries already in use in project
- Architecture: HIGH - Pattern from existing JobForm code, RTK Query already used
- Pitfalls: HIGH - Identified from code review of existing patterns

**Research date:** 2026-03-18
**Valid until:** 30 days (stable integration pattern)