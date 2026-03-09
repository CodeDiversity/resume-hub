# Integration Flows

This document describes the end-to-end integration flows from user entry through job analysis to resume tailoring.

## Flow 1: Entry to Analysis

The complete flow from user selecting a job to seeing analysis results:

### 1. User Trigger
User selects a job from `JobList` and navigates to the job detail page.

### 2. Page Load
`JobDetailPage` loads the job using `useGetJobQuery(jobId)`.

### 3. Hook Invocation
The `JobAnalysisView` component invokes the canonical `useSharedJobAnalysis` hook:

```typescript
// client/src/features/jobs/components/JobAnalysisView.tsx (lines 37-41)
const { state, data: analysis, refetch } = useSharedJobAnalysis({
  jobId: job.id,
  skip: !job.id || !job.jobDescription,
});
```

The hook accepts options:
- `jobId`: The job ID to fetch analysis for
- `skip`: Skip the query if jobId is not provided (defaults to false)

### 4. API Call
RTK Query makes a GET request to `/jobs/:id/analysis`:

```typescript
// client/src/features/jobs/jobsApi.ts (lines 51-54)
getJobAnalysis: builder.query<JobAnalysis, string>({
  query: (id) => `/jobs/${id}/analysis`,
  providesTags: (_, __, id) => [{ type: 'Job' as const, id: `analysis-${id}` }],
}),
```

Authentication is handled via JWT in the `baseQuery` setup (RTK Query interceptors).

### 5. Server Processing
The request hits `JobAnalysisOrchestratorService.analyzeSavedJobDescription()`:

```typescript
// server/src/analysis/job-analysis-orchestrator.service.ts (lines 15-63)
async analyzeSavedJobDescription(jobId: string, userId: string): Promise<KeywordAnalysis | null> {
  // Step 1: Fetch job from DB
  const job = await this.prisma.job.findFirst({
    where: { id: jobId, userId },
  });

  if (!job || !job.jobDescription) {
    return null;
  }

  // Step 2: Fetch user profile data (parallel fetch)
  const [workHistories, projects, skills, education, training, bullets] = await Promise.all([
    this.prisma.workHistory.findMany({ where: { userId }, include: { bullets: true } }),
    this.prisma.project.findMany({ where: { userId } }),
    this.prisma.skill.findMany({ where: { userId } }),
    this.prisma.education.findMany({ where: { userId } }),
    this.prisma.training.findMany({ where: { userId } }),
    this.bulletsService.findAll(userId),
  ]);

  // Step 3: Build user profile object
  const userProfile: UserProfile = {
    workHistories: workHistories as UserProfile['workHistories'],
    projects: projects as UserProfile['projects'],
    skills: skills as UserProfile['skills'],
    education: education as UserProfile['education'],
    training: training as UserProfile['training'],
  };

  // Step 4: Build bullet library
  const library: BulletLibrary = {
    bullets: bullets.map((bullet) => ({ id: bullet.id, text: bullet.text })),
  };

  // Step 5: Run parser engine analysis
  return this.parserEngineService.analyzeJobDescription(job.jobDescription, userProfile, library);
}
```

### 6. Response
A `JobAnalysis` object is returned with:
- `score`: Overall match score (0-100)
- `matched`: Array of matched keywords
- `missing`: Array of missing keywords
- `keywords`: All identified keywords
- `summary`: Human-readable match summary
- `breakdown`: Detailed breakdown by category
- `suggestions`: Actionable suggestions sorted by priority score

### 7. Client Rendering
`JobAnalysisView` displays the results:
- Match gauge visualization
- Match summary panel
- Match comparison (matched vs missing)
- Breakdown by category
- Actionable insights sorted by priority score

---

## Flow 2: Analysis to Resume Tailoring

The complete flow from viewing analysis to tailoring a resume:

### 1. User Trigger
User clicks the "Tailor Resume" button in `JobAnalysisView`:

```typescript
// client/src/features/jobs/components/JobAnalysisView.tsx (lines 118-143)
<Button
  variant="contained"
  size="large"
  startIcon={<EditIcon />}
  onClick={() => {
    const baseUrl = "/resumes/build";
    const params = new URLSearchParams();
    params.append("job", job.id);
    if (existingResume?.id) {
      params.append("resume", existingResume.id);
    }
    navigate(`${baseUrl}?${params.toString()}`);
  }}
>
  Tailor Resume
</Button>
```

### 2. Navigation
Navigate with query parameters:
- `job`: The job ID
- `resume`: (Optional) Existing resume ID if already linked

URL format: `/resumes/build?job={jobId}&resume={resumeId}`

### 3. Route Load
`BuildResumeWorkflow` receives job context from query params via `useBuilderUrlSync`:

```typescript
// client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx (lines 234-243)
export default function BuildResumeWorkflow({
  resume,
  initialJobId,
  onSaved,
}: BuildResumeWorkflowProps) {
  const initialDraft = useMemo(
    () => toInitialDraft(resume, initialJobId),
    [resume, initialJobId],
  );
  const { draft, actions } = useResumeBuilderDraft(initialDraft);
  const { initialUrlParams } = useBuilderUrlSync({ draft, actions });
```

### 4. TailoringPanel Integration
The `TailoringPanel` component receives job analysis data and displays:
- Matched keywords for inclusion
- Missing keywords as suggestions
- Priority-sorted actionable insights

### 5. User Selection Flow
1. User views matched and missing keywords
2. User selects which keywords to incorporate
3. User can add new bullets based on suggestions
4. Resume content is updated with tailored bullets

### 6. Resume Update
Selected bullets are linked to work history entries or created as new bullets in the resume.

---

## State Management

### Client State Model

The `useSharedJobAnalysis` hook normalizes RTK Query state into explicit buckets:

```typescript
// client/src/features/jobs/hooks/useSharedJobAnalysis.ts (lines 5-10)
export type AnalysisState =
  | { status: 'loading' }        // Initial fetch in progress
  | { status: 'refreshing' }     // Background refresh in progress
  | { status: 'empty' }          // Job exists but no analysis (no jobDescription)
  | { status: 'error'; error: unknown }  // API error (401 = auth, 500 = server)
  | { status: 'success'; data: JobAnalysis };  // Analysis data available
```

State transitions are documented in lines 72-86 of the hook.

### RTK Query Features

- **Caching**: Results are cached by job ID
- **Deduplication**: Multiple components requesting same analysis get cached data
- **Background Refetch**: Optional refetch on focus/reconnect

### Skip Pattern

The hook uses `skipToken` to avoid "empty string args" patterns:

```typescript
// client/src/features/jobs/hooks/useSharedJobAnalysis.ts (lines 55-57)
// Use skipToken pattern to avoid empty string args - this is the canonical way
// to skip RTK Query requests when IDs are missing
const queryArg = jobId && !skip ? jobId : skipToken;
```

### Error Handling

- **401 Unauthorized**: Authentication required (JWT token missing/expired)
- **500 Server Error**: Server-side processing failed
- **null response**: Treated as "empty" state, not error (job exists but no analysis yet)

### Refetch Pattern

Manual refresh is available via `refetch()`:

```typescript
// client/src/features/jobs/components/JobAnalysisView.tsx (lines 85-92)
<Button
  color="inherit"
  size="small"
  onClick={() => refetch()}
  startIcon={<RefreshIcon />}
>
  Retry
</Button>
```

---

## Component Data Flow

```
JobList
    │
    ▼
JobDetailPage ────► JobAnalysisView
    │                   │
    │                   ├──► useSharedJobAnalysis({ jobId })
    │                   │
    │                   └──► useGetJobAnalysisQuery(jobId)
    │                           │
    │                           ▼
    │                   GET /jobs/:id/analysis
    │                           │
    │                           ▼
    │                   JobAnalysisOrchestratorService
    │                           │
    │                   ┌───────┴───────┐
    │                   ▼               ▼
    │           Prisma          ParserEngineService
    │           (DB)             (Analysis)
    │                   │
    │                   ▼
    │           JobAnalysis (response)
    │                   │
    │                   ▼
    │           JobAnalysisView (display)
    │                   │
    │                   ▼
    │           "Tailor Resume" button ──► navigate(`/resumes/build?job=${jobId}`)
    │                                               │
    │                                               ▼
    │                                   BuildResumeWorkflow
    │                                               │
    │                                               ├──► TailoringPanel
    │                                               │       (keyword selection)
    │                                               │
    │                                               └──► Resume content updated
```

---

## Code References

### Client Files

- `client/src/features/jobs/hooks/useSharedJobAnalysis.ts` - Canonical hook for job analysis state
- `client/src/features/jobs/jobsApi.ts` (lines 51-54) - RTK Query endpoint definition
- `client/src/features/jobs/components/JobAnalysisView.tsx` - Analysis display and navigation
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` - Resume builder with job context
- `client/src/features/resumes/components/build-resume/TailoringPanel.tsx` - Keyword selection UI
- `client/src/features/resumes/hooks/useBuilderUrlSync.ts` - Query param handling

### Server Files

- `server/src/analysis/job-analysis-orchestrator.service.ts` (lines 15-63) - Analysis orchestration
- `server/src/parser/parser-engine.service.ts` - Core analysis engine
