# Phase 93 Plan: Application Tracking Forms Validation

**Phase:** 93
**Goal:** Add inline validation to JobForm, ApplicationForm, and InterviewForm using React Hook Form + zod + MUI helperText
**Pattern:** Follow Phase 90 auth forms validation pattern

## Current State Analysis

### JobForm (`client/src/features/jobs/components/JobForm.tsx`)
- Uses controlled components with manual useState validation
- Currently validates: title (required), company (required)
- Missing: URL format validation for jobUrl, date format validation

### ApplicationForm (`client/src/features/applications/components/ApplicationForm.tsx`)
- Uses controlled components with manual useState validation
- Currently validates: jobId (required), appliedDate (required)
- Missing: stage validation, resumeId (optional but should allow empty), date format

### InterviewForm (`client/src/features/interviews/components/InterviewForm.tsx`)
- Uses controlled components with manual useState validation
- Currently validates: interviewer (required), scheduledDate (required)
- Missing: type validation (already has required attribute but no error display)

## Requirements (APPV-01 through APPV-09)

| Code | Requirement |
|------|-------------|
| APPV-01 | JobForm: company required |
| APPV-02 | JobForm: title required |
| APPV-03 | JobForm: applicationDate (dateFound) required |
| APPV-04 | JobForm: URL format validation for job posting link |
| APPV-05 | ApplicationForm: jobId required |
| APPV-06 | ApplicationForm: resumeId optional |
| APPV-07 | ApplicationForm: stage required |
| APPV-08 | InterviewForm: applicationId required |
| APPV-09 | InterviewForm: date format validation |

## Implementation Plan

### Task 1: Create shared Zod schemas for application tracking

**File:** `shared/src/forms/application-tracking.schema.ts`

```typescript
import { z } from 'zod';

// Job validation schema
export const JobSchema = z.object({
  company: z.string().min(1, 'Company is required').max(200, 'Company must be under 200 characters'),
  title: z.string().min(1, 'Title is required').max(200, 'Title must be under 200 characters'),
  location: z.string().max(200).optional(),
  remoteStatus: z.enum(['REMOTE', 'HYBRID', 'ONSITE']).optional(),
  jobDescription: z.string().max(50000).optional(),
  jobUrl: z.string().url('Invalid URL format').max(2000).optional().or(z.literal('')),
  dateFound: z.string().min(1, 'Date found is required'),
});

// Application validation schema
export const ApplicationSchema = z.object({
  jobId: z.string().min(1, 'Job is required'),
  resumeId: z.string().optional(),
  stage: z.enum(['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED', 'GHOSTED'], {
    errorMap: () => ({ message: 'Stage is required' }),
  }),
  notes: z.string().optional(),
  appliedDate: z.string().min(1, 'Applied date is required'),
});

// Interview validation schema
export const InterviewSchema = z.object({
  applicationId: z.string().min(1, 'Application is required'),
  type: z.enum(['PHONE', 'VIDEO', 'ONSITE', 'TECHNICAL', 'BEHAVIORAL', 'PANEL'], {
    errorMap: () => ({ message: 'Interview type is required' }),
  }),
  interviewer: z.string().min(1, 'Interviewer name is required'),
  interviewerEmail: z.string().email('Invalid email format').optional().or(z.literal('')),
  scheduledDate: z.string().min(1, 'Scheduled date is required'),
  outcome: z.enum(['PENDING', 'PASSED', 'FAILED', 'WITHDRAWN']).optional(),
  notes: z.string().optional(),
});

export type JobDto = z.infer<typeof JobSchema>;
export type ApplicationDto = z.infer<typeof ApplicationSchema>;
export type InterviewDto = z.infer<typeof InterviewSchema>;
```

### Task 2: Update JobForm to use React Hook Form + zod

**File:** `client/src/features/jobs/components/JobForm.tsx`

Changes:
1. Add imports: useForm, zodResolver, JobSchema
2. Replace useState controls with react-hook-form register
3. Set mode: 'all' for validation on change/blur
4. Add error display via helperText for all validated fields
5. Update jobUrl field with URL validation
6. Update dateFound with required validation

### Task 3: Update ApplicationForm to use React Hook Form + zod

**File:** `client/src/features/applications/components/ApplicationForm.tsx`

Changes:
1. Add imports: useForm, zodResolver, ApplicationSchema
2. Replace useState controls with react-hook-form register
3. Set mode: 'all' for validation on change/blur
4. Add error display via helperText for all validated fields
5. Ensure stage has proper validation
6. Pass applicationId as prop (from parent component)

### Task 4: Update InterviewForm to use React Hook Form + zod

**File:** `client/src/features/interviews/components/InterviewForm.tsx`

Changes:
1. Add imports: useForm, zodResolver, InterviewSchema
2. Replace useState controls with react-hook-form register
3. Set mode: 'all' for validation on change/blur
4. Add error display via helperText for all validated fields
5. Add type validation (currently missing error display)
6. Add applicationId prop for validation

### Task 5: Update exports in shared forms index

**File:** `shared/src/forms/index.ts`

Add:
```typescript
export * from './application-tracking.schema';
```

## Verification Checklist

- [ ] JobForm validates company (required)
- [ ] JobForm validates title (required)
- [ ] JobForm validates dateFound (required)
- [ ] JobForm validates jobUrl (URL format)
- [ ] ApplicationForm validates jobId (required)
- [ ] ApplicationForm validates resumeId (optional)
- [ ] ApplicationForm validates stage (required enum)
- [ ] ApplicationForm validates appliedDate (date format)
- [ ] InterviewForm validates applicationId (required)
- [ ] InterviewForm validates scheduledDate (date format)
- [ ] InterviewForm validates type (required enum)
- [ ] All forms use mode: 'all' for real-time validation
- [ ] All forms display errors via MUI helperText
- [ ] TypeScript compiles without errors

## Gap Resolution

| Gap | Resolution |
|-----|------------|
| APPV-01 | JobSchema: company min(1) |
| APPV-02 | JobSchema: title min(1) |
| APPV-03 | JobSchema: dateFound min(1) |
| APPV-04 | JobSchema: jobUrl.url() |
| APPV-05 | ApplicationSchema: jobId min(1) |
| APPV-06 | ApplicationSchema: resumeId optional |
| APPV-07 | ApplicationSchema: stage enum |
| APPV-08 | InterviewSchema: applicationId min(1) |
| APPV-09 | InterviewSchema: scheduledDate min(1) + date validation |
