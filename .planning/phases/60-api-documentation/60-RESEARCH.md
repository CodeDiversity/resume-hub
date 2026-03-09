# Phase 60: API Documentation - Research

**Researched:** 2026-03-07
**Domain:** REST API endpoints and integration flows
**Confidence:** HIGH

## Summary

This phase documents the REST API endpoints and end-to-end integration flows for Resume Hub's job analysis system:

1. **REST Endpoints** - Two main analysis endpoints: `GET /jobs/:id/analysis` and `POST /parser/analyze`
2. **Request/Response Contracts** - JobAnalysis schema defines score, matched keywords, missing keywords, suggestions, and breakdown
3. **Integration Flows** - User entry via job selection -> analysis display -> tailoring flow -> resume build
4. **Authentication** - All endpoints require JWT authentication via Bearer token

The system uses NestJS on the server with RTK Query on the client, connected through a well-defined schema shared via `shared/src/analysis.schema.ts`.

**Primary recommendation:** Document the two analysis endpoints with full request/response contracts, and trace the end-to-end flow from user entering a job through analysis display to resume tailoring.

<phase_requirements>

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| DOCS-06 | REST endpoints — Document key API routes (/jobs/:id/analysis, /parser/analyze), request/response contracts | JobsController (lines 40-43) defines GET /jobs/:id/analysis; ParserController (lines 16-25) defines POST /parser/analyze; both return JobAnalysis |
| DOCS-07 | Integration flows — Document end-to-end flows (entry → analysis → tailoring) | useSharedJobAnalysis hook fetches analysis; JobAnalysisView displays it; TailoringPanel initiates tailoring; BuildResumeWorkflow completes the flow |

</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| NestJS | Latest | Server framework | Industry standard for Node.js APIs |
| Redux Toolkit Query | Latest | Client API layer | Caching, deduping, background refetch |
| Zod | Latest | Schema validation | Shared validation between client/server |
| TypeScript | Latest | Type safety | Project requirement |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| JWT | Latest | Authentication | Bearer token auth on all endpoints |
| Prisma | Latest | Database ORM | Server data access layer |

### Data Types
| File | Purpose |
|------|---------|
| `shared/src/analysis.schema.ts` | JobAnalysis, MatchedKeyword, MissingKeyword, Suggestion, BreakdownGroup types |
| `server/src/jobs/jobs.controller.ts` | REST endpoint definitions |
| `server/src/jobs/jobs.service.ts` | Business logic for job operations |
| `server/src/analysis/job-analysis-orchestrator.service.ts` | Analysis orchestration |
| `client/src/features/jobs/jobsApi.ts` | RTK Query API definition |

## Architecture Patterns

### Recommended Project Structure

```
server/src/
├── jobs/
│   ├── jobs.controller.ts     # REST endpoints
│   ├── jobs.service.ts        # Business logic
│   └── dto/                   # Request/response DTOs
├── parser/
│   └── parser.controller.ts  # Legacy parser endpoint
├── analysis/
│   └── job-analysis-orchestrator.service.ts  # Analysis orchestration
└── shared/
    └── analysis.schema.ts    # Shared types (via symlink)

client/src/
├── features/
│   └── jobs/
│       ├── jobsApi.ts         # RTK Query endpoints
│       ├── hooks/
│       │   └── useSharedJobAnalysis.ts  # Canonical hook
│       └── components/
│           └── JobAnalysisView.tsx      # Analysis display
└── features/resumes/
    └── components/build-resume/
        └── TailoringPanel.tsx  # Tailoring integration
```

### Endpoint 1: GET /jobs/:id/analysis

**What:** Fetch analysis for a saved job

**When to use:** Display job analysis in JobAnalysisView

**Controller Definition:**
```typescript
// Source: server/src/jobs/jobs.controller.ts (lines 40-43)
@Get(':id/analysis')
async analyze(@Request() req: any, @Param('id') id: string) {
  return this.jobsService.analyzeJob(id, req.user.id);
}
```

**Service Implementation:**
```typescript
// Source: server/src/jobs/jobs.service.ts (lines 103-105)
async analyzeJob(id: string, userId: string) {
  return this.jobAnalysisOrchestratorService.analyzeSavedJobDescription(id, userId);
}
```

**Orchestrator Flow:**
```typescript
// Source: server/src/analysis/job-analysis-orchestrator.service.ts (lines 15-63)
async analyzeSavedJobDescription(jobId: string, userId: string): Promise<KeywordAnalysis | null> {
  // 1. Fetch saved job with jobDescription
  const job = await this.prisma.job.findFirst({ where: { id: jobId, userId } });
  if (!job || !job.jobDescription) return null;

  // 2. Fetch user profile (workHistory, projects, skills, education, training, bullets)
  const [workHistories, projects, skills, education, training, bullets] = await Promise.all([...]);

  // 3. Build UserProfile and BulletLibrary
  const userProfile: UserProfile = { workHistories, projects, skills, education, training };
  const library: BulletLibrary = { bullets: bullets.map(b => ({ id: b.id, text: b.text })) };

  // 4. Run parser engine analysis
  return this.parserEngineService.analyzeJobDescription(job.jobDescription, userProfile, library);
}
```

**Client API Call:**
```typescript
// Source: client/src/features/jobs/jobsApi.ts (lines 51-54)
getJobAnalysis: builder.query<JobAnalysis, string>({
  query: (id) => `/jobs/${id}/analysis`,
  providesTags: (_, __, id) => [{ type: 'Job' as const, id: `analysis-${id}` }],
}),
```

### Endpoint 2: POST /parser/analyze

**What:** Legacy endpoint that also triggers job analysis

**When to use:** Alternative entry point for analysis

**Controller Definition:**
```typescript
// Source: server/src/parser/parser.controller.ts (lines 16-25)
@UseGuards(JwtAuthGuard)
@Post('analyze')
async analyzeJobDescription(@Request() req, @Body() body: AnalyzeJobDescriptionDto) {
  const { jobId } = body;
  const userId = req.user.id;
  const analysis = await this.jobAnalysisOrchestratorService.analyzeSavedJobDescription(jobId, userId);
  return analysis;
}
```

**Request DTO:**
```typescript
// Source: server/src/parser/parser.controller.ts (lines 6-10)
class AnalyzeJobDescriptionDto {
  @IsString()
  @MaxLength(255)
  jobId: string;
}
```

**Authentication:** Both endpoints require JWT Bearer token via `JwtAuthGuard`

### Response Contract: JobAnalysis

```typescript
// Source: shared/src/analysis.schema.ts (lines 154-170)
export const JobAnalysisSchema = z.object({
  score: z.number().int().min(0).max(100),           // 0-100 match score
  summary: z.string(),                                // Human-readable summary
  matched: z.array(MatchedKeywordSchema),            // Keywords found in profile
  missing: z.array(MissingKeywordSchema),             // Keywords not in profile
  suggestions: z.array(SuggestionSchema),             // Actionable recommendations
  breakdown: z.array(BreakdownGroupSchema),           // Detailed score breakdown
  keywords: z.array(z.object({                        // Extracted JD keywords
    text: z.string(),
    category: z.string(),
    startIndex: z.number(),
    length: z.number(),
    canonicalId: z.string(),
  })),
}).strict();
```

### Integration Flow 1: Entry to Analysis

```
User selects job
    │
    ▼
JobDetailPage loads job
    │
    ▼
useSharedJobAnalysis({ jobId })
    │
    ▼
GET /jobs/:id/analysis (JWT auth)
    │
    ▼
JobAnalysisOrchestratorService.analyzeSavedJobDescription()
    │
    ├── Fetch job from DB
    ├── Fetch user profile (workHistory, projects, skills, education, training)
    ├── Fetch bullet library
    └── Run parser engine analysis
    │
    ▼
JobAnalysis returned (score, matched, missing, suggestions, breakdown)
    │
    ▼
JobAnalysisView displays results
```

### Integration Flow 2: Analysis to Tailoring

```
JobAnalysisView displays analysis
    │
    ├── User reviews matched/missing keywords
    ├── User reviews suggestions
    └── User clicks "Add to Resume" or "Tailor Resume"
    │
    ▼
Navigate to /resumes/build?jobId=XXX&resumeId=YYY
    │
    ▼
BuildResumeWorkflow loads with job context
    │
    ▼
TailoringPanel receives job analysis data
    │
    ├── Shows matched keywords for inclusion
    ├── Shows missing keywords as suggestions
    └── User selects which to incorporate
    │
    ▼
Resume updated with tailored content
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| API state management | Custom fetch + useState | RTK Query | Caching, deduping, background refetch built-in |
| Auth headers | Manual token management | RTK fetchBaseQuery prepareHeaders | Centralized, consistent |
| Shared types | Duplicate definitions | shared/analysis.schema.ts | Single source of truth |
| Analysis fetching | Multiple hooks | useSharedJobAnalysis | Canonical pattern, state normalization |

**Key insight:** The `skipToken` pattern is the canonical way to conditionally skip RTK Query requests when IDs are missing. Never use empty strings as query arguments.

## Common Pitfalls

### Pitfall 1: Null Response Handling
**What goes wrong:** Null responses treated as errors
**Why it happens:** Analysis may not exist yet for a new job
**How to avoid:** Treat null as empty state, not error (see useSharedJobAnalysis normalization)
**Warning signs:** Error UI shown when job has no description

### Pitfall 2: Authentication Missing
**What goes wrong:** Requests fail with 401 Unauthorized
**Why it happens:** Forgetting to include Bearer token
**How to avoid:** Use RTK Query's prepareHeaders in baseQuery (see client/src/services/rtk.ts)
**Warning signs:** Console shows 401 errors

### Pitfall 3: Circular Dependencies
**What goes wrong:** Analysis endpoint can't resolve
**Why it happens:** Circular import between jobs and analysis modules
**How to avoid:** Use forwardRef() or restructure service dependencies
**Warning signs:** NestJS DI container errors

## Code Examples

### Example 1: Full Analysis Endpoint Request

```
GET /jobs/abc123/analysis
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

### Example 2: Analysis Response

```json
// Source: shared/src/analysis.schema.ts
{
  "score": 72,
  "summary": "Good match - 8 of 12 key skills identified",
  "matched": [
    {
      "canonicalId": "skill:react",
      "score": 85,
      "isPriority": true,
      "category": "technical",
      "provenance": [
        { "source": "Skill", "detail": "React" }
      ]
    }
  ],
  "missing": [
    {
      "canonicalId": "skill:typescript",
      "isPriority": true,
      "category": "technical",
      "gapType": "direct_missing"
    }
  ],
  "suggestions": [
    {
      "id": "suggestion-1",
      "keyword": "TypeScript",
      "category": "CONTENT_GAP",
      "action": "CREATE_CONTENT",
      "title": "Add TypeScript experience",
      "description": "Create bullet about TypeScript usage"
    }
  ],
  "breakdown": [
    {
      "id": "technical",
      "title": "Technical Skills",
      "kind": "matched",
      "items": [...]
    }
  ],
  "keywords": [
    { "text": "React", "category": "technical", "startIndex": 45, "length": 5, "canonicalId": "skill:react" }
  ]
}
```

### Example 3: Client Hook Usage

```typescript
// Source: client/src/features/jobs/hooks/useSharedJobAnalysis.ts (lines 50-69)
const { state, data: analysis, refetch } = useSharedJobAnalysis({
  jobId: job.id,
  skip: !job.id || !job.jobDescription,
});

// Render based on state.status
switch (state.status) {
  case 'loading': return <Spinner />;
  case 'error': return <ErrorAlert action={refetch} />;
  case 'empty': return <EmptyAlert />;
  case 'success': return <AnalysisContent analysis={analysis} />;
}
```

### Example 4: Tailoring Flow Initiation

```typescript
// Source: client/src/features/jobs/components/JobAnalysisView.tsx (in navigation logic)
const handleTailorResume = () => {
  navigate(`/resumes/build?jobId=${job.id}&resumeId=${selectedResumeId}`);
};
// Navigates to BuildResumeWorkflow with job context
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Multiple API endpoints | Unified JobAnalysisOrchestrator | v3.1 | Single source of analysis logic |
| Custom fetch + useState | RTK Query | v3.0 | Built-in caching and deduping |
| Null as error | Empty state bucket | v3.0 | Correct null handling |
| Hardcoded types | Shared Zod schema | v3.0 | Type consistency client/server |

**Deprecated/outdated:**
- POST /parser/analyze: Legacy endpoint, prefer GET /jobs/:id/analysis
- Custom loading spinners: Replaced by state-based rendering
- Hardcoded type definitions: Use shared schema

## Open Questions

1. **Should POST /parser/analyze be deprecated?**
   - What we know: It duplicates GET /jobs/:id/analysis functionality
   - What's unclear: Whether any clients still rely on it
   - Recommendation: Document both endpoints but note GET is preferred

2. **Should we add OpenAPI/Swagger documentation?**
   - What we know: Current docs are markdown-based
   - What's unclear: Whether team wants auto-generated API docs
   - Recommendation: Stick to markdown docs for now, consider OpenAPI in future

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest (client), Jest (server) |
| Config files | client/vitest.config.ts, server/jest.config.js |
| Quick run command | `npm run test -- client/src/features/jobs` or `npm run test -- server/src/jobs` |
| Full suite command | `npm run test -- client/src && npm run test -- server/src` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| DOCS-06 | REST endpoints documented | Manual review | N/A | N/A |
| DOCS-07 | Integration flows documented | Manual review | N/A | N/A |

### Sampling Rate
- **Per task commit:** N/A (documentation task)
- **Per wave merge:** Review all docs for accuracy
- **Phase gate:** Both success criteria documented

### Wave 0 Gaps
- None — existing test infrastructure covers API endpoint tests

## Sources

### Primary (HIGH confidence)
- `server/src/jobs/jobs.controller.ts` - GET /jobs/:id/analysis endpoint
- `server/src/parser/parser.controller.ts` - POST /parser/analyze endpoint
- `server/src/jobs/jobs.service.ts` - Job service with analyzeJob method
- `server/src/analysis/job-analysis-orchestrator.service.ts` - Analysis orchestration
- `client/src/features/jobs/jobsApi.ts` - RTK Query API definitions
- `client/src/features/jobs/hooks/useSharedJobAnalysis.ts` - Client analysis hook
- `shared/src/analysis.schema.ts` - JobAnalysis type definitions

### Secondary (MEDIUM confidence)
- `server/src/jobs/__tests__/jobs.controller.spec.ts` - Controller tests
- `server/src/parser/parser.controller.spec.ts` - Parser controller tests

### Tertiary (LOW confidence)
- None needed — primary sources are authoritative

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All libraries are documented in code
- Architecture: HIGH - Patterns clear from code and tests
- Pitfalls: HIGH - Based on comprehensive test coverage

**Research date:** 2026-03-07
**Valid until:** 30 days (documentation task, stable codebase)
