# Phase 57: Legacy Path Removal & Parity Hardening - Research

**Researched:** 2026-03-07
**Domain:** Legacy route removal, cross-navigation state preservation, analysis-to-tailoring handoff continuity
**Confidence:** HIGH

## Summary

This research investigates implementation patterns for Phase 57: removing legacy analysis drift and ensuring seamless movement from analysis into resume tailoring. The phase depends on Phase 56 (Recommendation Quality & Score Rationale) and must satisfy requirement ACTN-02: "User can move from analysis into resume tailoring without losing the current job context or recommended next actions."

The existing codebase has strong foundations: `ParseJDPage` is already a redirect-only shim (Phase 54-02), `JobAnalysisView` uses `useSharedJobAnalysis` as the canonical data hook (Phase 54-01), and the builder accepts `jobId` and `resumeId` via URL parameters. However, there are continuity gaps in the handoff: job context can be lost during navigation, URL parameter state is not preserved across route transitions, and the TailoringPanel's actions don't feed back into the analysis view.

**Primary recommendation:** Preserve job context via explicit URL parameter passing during analysis-to-tailoring navigation; enhance `useBuilderUrlSync` to restore job context on page reload; remove any remaining legacy parse-route UI behavior that isn't already redirect-only.

## User Constraints (from CONTEXT.md)

*No CONTEXT.md exists for this phase - research scope is unconstrained by prior decisions.*

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| ACTN-02 | User can move from analysis into resume tailoring without losing the current job context or recommended next actions | See "State Preservation Across Navigation" and "URL Parameter Continuity" sections |

## Standard Stack

### Core
| Library/Pattern | Version | Purpose | Why Standard |
|-----------------|---------|---------|--------------|
| React Router 7 | Current | Route-driven navigation, `useSearchParams`, `useNavigate` | Already used in `BuildResumePage`, `JobAnalysisView` |
| RTK Query | 2.11 | Server-state cache with tag-based invalidation | `jobsApi.getJobAnalysis` uses `providesTags: ['Job']` |
| `useBuilderUrlSync` | Existing | URL parameter parsing for auto-add/auto-create actions | Already handles `autoAdd`, `type`, `autoCreate`, `keyword` |
| `useSharedJobAnalysis` | Existing | Canonical analysis data fetch | Phase 54-01 established as single owner |

### Supporting
| Library/Pattern | Version | Purpose | When to Use |
|-----------------|---------|---------|-------------|
| URLSearchParams API | Native | Build query strings for navigation | `JobAnalysisView` already uses for tailor navigation |
| React Router `useNavigate` | Current | Programmatic navigation with state | For analysis-to-builder transitions |
| Session storage fallback | Custom | Persist job context across reloads | If URL params alone are insufficient |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| URL parameters for job context | Redux global state | URL is reload-proof, deep-linkable; Redux requires persistence layer |
| Explicit nav params in every handler | React Router `state` option | URL params survive reload; `state` is lost on refresh |
| Session storage for handoff | localStorage | Session is scoped to tab, auto-clears; localStorage persists indefinitely |

**Installation:** No new dependencies required. All patterns use existing React Router and URL APIs.

## Architecture Patterns

### Recommended State Preservation Flow

```
┌─────────────────────────────────────────────────────────────────┐
│ JobAnalysisView (at /jobs/:id/analysis)                         │
│                                                                 │
│  Current state:                                                 │
│  - jobId from route params                                      │
│  - analysis data from useSharedJobAnalysis(jobId)               │
│  - existingResume from useGetResumesQuery()                     │
│                                                                 │
│  "Tailor Resume" CTA click:                                     │
│  → Navigate to /resumes/build?job=:jobId&resume=:resumeId       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ BuildResumePage (at /resumes/build)                             │
│                                                                 │
│  URL params parsed:                                             │
│  - jobId from searchParams.get('job')                           │
│  - resumeId from searchParams.get('resume')                     │
│                                                                 │
│  ResumeBuilder receives:                                        │
│  - initialJobId={jobId}                                         │
│  - resume={useGetResumeQuery(resumeId)}                         │
│                                                                 │
│  BuildResumeWorkflow uses:                                      │
│  - useBuilderUrlSync() → handles autoAdd, autoCreate            │
│  - useResumeBuilder() → loads jobs, matches jobId               │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ TailoringPanel (drawer inside BuildResumeWorkflow)              │
│                                                                 │
│  Receives:                                                      │
│  - job from jobs.find(j => j.id === draft.metadata.jobId)       │
│  - draft from useResumeBuilderDraft()                           │
│                                                                 │
│  Actions preserve context:                                      │
│  - handleAddContent() → adds bullet/skill to draft              │
│  - handleCreateBullet() → opens dialog with keyword prefill     │
│  - onOpenCreateBullet/onOpenCreateSkill from parent             │
└─────────────────────────────────────────────────────────────────┘
```

### Pattern 1: Explicit Job Context Passing on Navigation

When navigating from analysis to tailoring, explicitly pass both `jobId` and `resumeId`:

```typescript
// client/src/features/jobs/components/JobAnalysisView.tsx

const handleNavigateToTailoring = () => {
  const baseUrl = "/resumes/build";
  const params = new URLSearchParams();

  // ALWAYS pass jobId explicitly - this is the handoff contract
  params.append("job", job.id);

  // Pass existing resume ID if available for edit-in-place behavior
  if (existingResume?.id) {
    params.append("resume", existingResume.id);
  }

  navigate(`${baseUrl}?${params.toString()}`);
};

// Primary "Tailor Resume" CTA
<Button
  variant="contained"
  size="large"
  fullWidth
  startIcon={<EditIcon />}
  onClick={handleNavigateToTailoring}
  sx={{ mb: 3, py: 1.5, fontWeight: 600 }}
>
  Tailor Resume
</Button>
```

**Why:** URL parameters survive page reloads, enable deep-linking, and are visible to users. React Router's `state` option would be lost on refresh.

### Pattern 2: Enhanced useBuilderUrlSync for Job Context Restoration

Extend `useBuilderUrlSync` to restore job context from URL on initial load:

```typescript
// client/src/features/resumes/hooks/useBuilderUrlSync.ts (enhanced)

interface UseBuilderUrlSyncProps {
  draft: ResumeBuilderDraft;
  actions: {
    setWorkHistoryBulletIds: (ids: string[]) => void;
    setSelectedSkillIds: (ids: string[]) => void;
    updateMetadata: (metadata: { jobId?: string }) => void; // NEW
  };
}

export const useBuilderUrlSync = ({ draft, actions }: UseBuilderUrlSyncProps) => {
  const searchParamsString = typeof window !== 'undefined' ? window.location.search : '';

  const initialUrlParams = useMemo(() => {
    const params = new URLSearchParams(searchParamsString);
    const autoAddId = params.get('autoAdd');
    const type = params.get('type');
    const autoCreate = params.get('autoCreate');
    const keyword = params.get('keyword');
    const jobId = params.get('job'); // NEW: preserve job context
    const shouldOpenTailoring = Boolean(
      (autoAddId && type) || (autoCreate && keyword) || jobId
    );

    return {
      autoAddId,
      type,
      autoCreate,
      keyword,
      jobId, // NEW
      shouldOpenTailoring,
    };
  }, [searchParamsString]);

  const hasHandledUrlParams = useRef(false);

  useEffect(() => {
    if (hasHandledUrlParams.current) return;

    const { autoAddId, type, autoCreate, keyword, jobId } = initialUrlParams;

    // NEW: Restore job context from URL if draft doesn't have it
    if (jobId && !draft.metadata.jobId) {
      actions.updateMetadata({ jobId });
    }

    if (autoAddId && type) {
      if (type === 'bullet') {
        if (!draft.selections.workHistoryBulletIds.includes(autoAddId)) {
          actions.setWorkHistoryBulletIds([...draft.selections.workHistoryBulletIds, autoAddId]);
        }
      } else if (type === 'skill') {
        if (!draft.selections.skillIds.includes(autoAddId)) {
          actions.setSelectedSkillIds([...draft.selections.skillIds, autoAddId]);
        }
      }
    } else if (autoCreate && keyword) {
      // Auto-create dialogs will be opened by parent based on these params
    }

    hasHandledUrlParams.current = true;
  }, [actions, draft, initialUrlParams]);

  return { initialUrlParams };
};
```

**Why:** If user reloads the builder page, job context is restored from URL rather than lost.

### Pattern 3: Tailoring Panel Job Context Awareness

Ensure `TailoringPanel` receives and uses the job from the builder's draft context:

```typescript
// client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx

const selectedJob = useMemo(
  () => jobs.find((job) => job.id === draft.metadata.jobId),
  [jobs, draft.metadata.jobId],
);

// Pass to TailoringPanel
{selectedJob && (
  <TailoringPanel
    open={tailoringPanelOpen}
    onClose={() => setTailoringPanelOpen(false)}
    job={selectedJob}
    draft={draft}
    actions={actions}
    profile={{ bullets, skills, projects, workHistory }}
    onOpenCreateBullet={handleOpenCreateBulletDialog}
    onOpenCreateSkill={handleOpenCreateSkillDialog}
  />
)}
```

**Why:** The panel must show analysis for the CURRENT job in the builder, not a stale job from elsewhere.

### Pattern 4: Suggestion Action Handoff with Full Context

When a suggestion action is triggered from analysis, preserve the full navigation context:

```typescript
// client/src/features/jobs/components/JobAnalysisView.tsx

const SuggestionItem: React.FC<{
  suggestion: Suggestion;
  jobId: string;
  resumeId?: string;
}> = ({ suggestion, jobId, resumeId }) => {
  const navigate = useNavigate();

  const handleAction = () => {
    const baseUrl = "/resumes/build";
    const params = new URLSearchParams();

    // Core context
    params.append("job", jobId);
    if (resumeId) params.append("resume", resumeId);

    // Action-specific params
    if (suggestion.action === ActionType.ADD_TO_RESUME) {
      if (suggestion.metadata.bulletId) {
        params.append("autoAdd", suggestion.metadata.bulletId);
        params.append("type", "bullet");
      } else if (suggestion.metadata.skillId) {
        params.append("autoAdd", suggestion.metadata.skillId);
        params.append("type", "skill");
      }
    } else if (suggestion.action === ActionType.CREATE_CONTENT) {
      const keyword = suggestion.metadata.keyword;
      const category = suggestion.metadata.category;
      if (keyword) {
        params.append("autoCreate", category === "SOFT" ? "skill" : "bullet");
        params.append("keyword", keyword);
      }
    }

    navigate(`${baseUrl}?${params.toString()}`);
  };

  // ... rest of component
};
```

**Why:** This is the existing pattern and it's correct - ACTN-02 is already partially satisfied. The enhancement is ensuring `useBuilderUrlSync` and `useResumeBuilder` properly restore this context.

### Anti-Patterns to Avoid

- **Don't rely on Redux state alone for handoff** - Redux state is lost on page reload unless persisted; URL params survive
- **Don't use React Router `state` for critical navigation data** - `state` is not URL-visible and is lost on refresh
- **Don't assume job context will be in draft.metadata** - Always check and restore from URL if missing
- **Don't open TailoringPanel without a job** - Panel should be disabled/no-op if `!selectedJob`

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Job context persistence | Custom localStorage wrapper | URLSearchParams in navigation URL | URL is browser-native, reload-proof, deep-linkable |
| Resume handoff state | Global Redux flag for "coming from analysis" | Explicit `jobId` and `resumeId` URL params | Explicit is testable; implicit flags create hidden coupling |
| Auto-add behavior | Custom effect-based action dispatcher | Existing `useBuilderUrlSync` pattern | Already handles `autoAdd`/`autoCreate` semantics |
| Cross-route analysis state | Duplicate analysis fetch in builder | Rely on `jobsApi` RTK Query cache | Cache already has analysis from previous fetch; no refetch needed |
| Tailoring panel job lookup | Pass job through multiple component layers | Compute from `draft.metadata.jobId` in builder | Single source of truth; avoids prop drilling stale data |

**Key insight:** The existing URL parameter pattern (`job`, `resume`, `autoAdd`, `type`, `autoCreate`, `keyword`) is the correct handoff mechanism. The phase work is primarily about: (1) ensuring these parameters are ALWAYS passed during analysis-to-tailoring navigation, (2) ensuring `useBuilderUrlSync` restores job context on load, and (3) verifying TailoringPanel receives the correct job from builder context.

## Common Pitfalls

### Pitfall 1: Job Context Lost on Navigation
**What goes wrong:** User clicks "Tailor Resume" from analysis, arrives at builder with no job selected
**Why it happens:** Navigation only passes `resumeId` without `jobId`, or `useResumeBuilder` doesn't load jobs before context is needed
**How to avoid:** ALWAYS append `job` to URL params; verify `useResumeBuilder` fetches jobs early in lifecycle
**Warning signs:** Builder shows "Select a job" dropdown as empty/unset; TailoringPanel doesn't open or shows no data

### Pitfall 2: Job Context Lost on Page Reload
**What goes wrong:** User reloads builder page, job selection is lost
**Why it happens:** Job context stored only in React state or Redux, not restored from URL
**How to avoid:** `useBuilderUrlSync` must restore `jobId` from URL params into `draft.metadata.jobId`
**Warning signs:** After reload, `draft.metadata.jobId` is undefined; TailoringPanel closes or shows wrong job

### Pitfall 3: Suggestion Actions Don't Preserve Context
**What goes wrong:** User clicks "Add to Resume" on a suggestion, arrives at builder but auto-add doesn't fire
**Why it happens:** URL params for `autoAdd`/`type` or `autoCreate`/`keyword` are missing or malformed
**How to avoid:** Use the existing `SuggestionItem.handleAction()` pattern; verify params are appended correctly
**Warning signs:** Builder opens but no dialog appears; bullet/skill not auto-selected

### Pitfall 4: TailoringPanel Shows Wrong Job Analysis
**What goes wrong:** Panel opens but shows analysis for a different job than intended
**Why it happens:** Panel receives job from stale closure or wrong lookup key
**How to avoid:** Compute `selectedJob` from `draft.metadata.jobId` at render time, not at component mount
**Warning signs:** Gauge score doesn't match expected job; keywords shown don't match job description

### Pitfall 5: RTK Query Cache Miss on Builder Load
**What goes wrong:** Builder shows loading state for jobs even though analysis page already loaded them
**Why it happens:** RTK Query tag invalidation is too aggressive, or builder uses a different query endpoint
**How to avoid:** Ensure `jobsApi.getJobs` uses consistent `providesTags`; don't invalidate 'Job' tags unnecessarily
**Warning signs:** Jobs list flashes loading state on builder mount; analysis data refetches unexpectedly

### Pitfall 6: Legacy Parse Route Still Has UI Ownership
**What goes wrong:** Some code path still renders analysis UI from `/jobs/:id/parse` instead of redirecting
**Why it happens:** Legacy `useJDParser` hook or `client/src/services/parser.ts` still used somewhere
**How to avoid:** Audit all imports of `useJDParser`; ensure `ParseJDPage` ONLY does redirect, no data fetching
**Warning signs:** Network tab shows `POST /parser/analyze` request; `ParseJDPage.test.tsx` tests UI behavior, not just redirect

## Code Examples

### Navigation from Analysis to Tailoring (Primary CTA)

```typescript
// client/src/features/jobs/components/JobAnalysisView.tsx

const handleTailorResume = () => {
  const baseUrl = "/resumes/build";
  const params = new URLSearchParams();

  // CRITICAL: Always pass jobId for ACTN-02 continuity
  params.append("job", job.id);

  // If resume exists, pass it for edit-in-place
  if (existingResume?.id) {
    params.append("resume", existingResume.id);
  }

  navigate(`${baseUrl}?${params.toString()}`);
};

// Primary CTA rendering
<Button
  variant="contained"
  size="large"
  fullWidth
  startIcon={<EditIcon />}
  onClick={handleTailorResume}
  sx={{
    mb: 3,
    py: 1.5,
    fontWeight: 600,
    boxShadow: 2,
    "&:hover": { boxShadow: 4 },
  }}
>
  Tailor Resume
</Button>
```

### Enhanced useBuilderUrlSync with Job Context Restoration

```typescript
// client/src/features/resumes/hooks/useBuilderUrlSync.ts

export const useBuilderUrlSync = ({ draft, actions }: UseBuilderUrlSyncProps) => {
  const searchParamsString = typeof window !== 'undefined' ? window.location.search : '';

  const initialUrlParams = useMemo(() => {
    const params = new URLSearchParams(searchParamsString);
    return {
      autoAddId: params.get('autoAdd'),
      type: params.get('type'),
      autoCreate: params.get('autoCreate'),
      keyword: params.get('keyword'),
      jobId: params.get('job'), // NEW for ACTN-02
      shouldOpenTailoring: Boolean(
        params.get('autoAdd') && params.get('type') ||
        params.get('autoCreate') && params.get('keyword') ||
        params.get('job') // Job context alone can trigger tailoring interest
      ),
    };
  }, [searchParamsString]);

  const hasHandledUrlParams = useRef(false);

  useEffect(() => {
    if (hasHandledUrlParams.current) return;

    const { jobId } = initialUrlParams;

    // Restore job context from URL
    if (jobId && !draft.metadata.jobId) {
      actions.updateMetadata({ jobId });
    }

    // ... existing autoAdd/autoCreate handling ...

    hasHandledUrlParams.current = true;
  }, [actions, draft.metadata.jobId, initialUrlParams]);

  return { initialUrlParams };
};
```

### Builder Job Context Computation for TailoringPanel

```typescript
// client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx

const selectedJob = useMemo(
  () => jobs.find((job) => job.id === draft.metadata.jobId),
  [jobs, draft.metadata.jobId],
);

// Conditional TailoringPanel rendering
{selectedJob && (
  <TailoringPanel
    open={tailoringPanelOpen}
    onClose={() => setTailoringPanelOpen(false)}
    job={selectedJob}
    draft={draft}
    actions={actions}
    profile={{
      bullets,
      skills,
      projects,
      workHistory,
    }}
    onOpenCreateBullet={handleOpenCreateBulletDialog}
    onOpenCreateSkill={handleOpenCreateSkillDialog}
  />
)}

// If no selected job but user tries to open tailoring, show info message
{!selectedJob && tailoringPanelOpen && (
  <Alert severity="info" sx={{ m: 2 }}>
    Select a job in Personal Info step to see tailoring insights.
  </Alert>
)}
```

### Legacy Parse Route Audit Check

```typescript
// Verify ParseJDPage is redirect-only (should match current state)

import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

export default function ParseJDPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      navigate(`/jobs/${id}/analysis`, { replace: true });
    } else {
      navigate('/jobs', { replace: true });
    }
  }, [id, navigate]);

  // MUST return null - no UI, no data fetching
  return null;
}

// RED FLAGS to check for in audit:
// - import { useJDParser } from ...  (legacy hook usage)
// - import { parserApi } from ...    (legacy parser service)
// - useState for analysis data
// - useEffect with fetch/axios call
// - Any JSX rendering analysis UI
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| ParseJDPage owns analysis data | ParseJDPage is redirect-only shim | Phase 54-02 | Single canonical analysis route |
| JobDetailPage tab state owns analysis view | /jobs/:id/analysis is dedicated route | Phase 54-02 | Deep-linkable, reloadable analysis |
| Multiple client hooks for analysis | useSharedJobAnalysis is single owner | Phase 54-01 | Consistent state buckets |
| Suggestions sorted by ID/category | Suggestions sorted by CONTENT_GAP first, then priority | Phase 55 | Actionability-aware ordering |
| Job context passed implicitly | Job context explicit via URL params | Phase 57 (this phase) | Reload-proof handoff |

**Deprecated/outdated:**
- `useJDParser` hook for saved-job analysis: Use `useSharedJobAnalysis` instead
- `client/src/services/parser.ts` for analysis fetching: Use `jobsApi.getJobAnalysis` instead
- Local tab state for analysis route selection: Use `/jobs/:id/analysis` route instead
- React Router `state` for critical navigation data: Use URLSearchParams instead

## Open Questions

1. **Should TailoringPanel auto-open when arriving from analysis with job context?**
   - What we know: `useBuilderUrlSync` detects `shouldOpenTailoring` from `autoAdd`/`autoCreate` params
   - What's unclear: Whether `jobId` alone should trigger auto-open, or if user must click "Tailoring Insights" button
   - Recommendation: Auto-open when `jobId` is present AND user came from analysis (detectable via referrer or explicit `from=analysis` param)

2. **Should job context persist beyond the current builder session?**
   - What we know: `draft.metadata.jobId` is current session state
   - What's unclear: Whether saved resume should always retain its `jobId` binding
   - Recommendation: Yes - `resume.jobId` is the persisted binding; draft should initialize from it

3. **Is there a need to navigate back from tailoring to analysis with preserved state?**
   - What we know: Builder has "back" navigation via breadcrumbs to Dashboard
   - What's unclear: Whether users need a "Return to Analysis" action
   - Recommendation: Add optional `from` param to track origin; provide "Back to Analysis" link if `from=analysis`

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Jest (unit), React Testing Library (component) |
| Config file | Root `package.json` scripts |
| Quick run command | `npm run test:ci` |
| Full suite command | `npm run test:ci` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| ACTN-02 | Navigate from analysis to tailoring preserves jobId | integration | `npm run test:ci` | ❌ Wave 0: `client/src/pages/__tests__/BuildResumePage-handoff.test.tsx` |
| ACTN-02 | Job context restored after builder page reload | integration | `npm run test:ci` | ❌ Wave 0: `client/src/features/resumes/hooks/__tests__/useBuilderUrlSync.test.tsx` |
| ACTN-02 | Suggestion action triggers auto-add with correct params | unit | `npm run test:ci` | ❌ Wave 0: `client/src/features/jobs/components/__tests__/SuggestionItem-handoff.test.tsx` |
| ACTN-02 | TailoringPanel receives correct job from builder context | unit | `npm run test:ci` | ❌ Wave 0: `client/src/features/resumes/components/build-resume/__tests__/TailoringPanel-jobContext.test.tsx` |
| N/A | ParseJDPage is redirect-only (no UI, no data fetch) | unit | `npm run test:ci` | ✅ Exists: `client/src/pages/__tests__/ParseJDPage.test.tsx` |

### Sampling Rate
- **Per task commit:** `npm run test:ci`
- **Per wave merge:** `npm run test:ci`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `client/src/pages/__tests__/BuildResumePage-handoff.test.tsx` — verifies jobId/resumeId passed from analysis
- [ ] `client/src/features/resumes/hooks/__tests__/useBuilderUrlSync.test.tsx` — verifies job context restoration from URL
- [ ] `client/src/features/jobs/components/__tests__/SuggestionItem-handoff.test.tsx` — verifies suggestion action URL construction
- [ ] `client/src/features/resumes/components/build-resume/__tests__/TailoringPanel-jobContext.test.tsx` — verifies panel receives correct job
- [ ] Audit existing `ParseJDPage.test.tsx` — confirm it tests redirect-only behavior, not UI

## Sources

### Primary (HIGH confidence)
- `client/src/pages/ParseJDPage.tsx` — Current redirect-only implementation
- `client/src/pages/JobAnalysisPage.tsx` — Canonical analysis route owner
- `client/src/pages/BuildResumePage.tsx` — Builder entry point with URL param parsing
- `client/src/features/jobs/components/JobAnalysisView.tsx` — Analysis view with navigation handlers
- `client/src/features/resumes/hooks/useBuilderUrlSync.ts` — URL param handling for auto-add/auto-create
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` — TailoringPanel integration
- `client/src/features/jobs/jobsApi.ts` — RTK Query cache tags for analysis

### Secondary (MEDIUM confidence)
- Phase 54 Research (`54-RESEARCH.md`) — Established shared analysis hook pattern
- Phase 55 Implementation — Suggestion sorting by CONTENT_GAP
- React Router v7 documentation — URLSearchParams and navigation patterns
- RTK Query documentation — Cache invalidation and tag types

### Tertiary (LOW confidence)
- ATS system handoff patterns — Industry practices not directly verified
- Optimal auto-open timing for TailoringPanel — Requires user testing validation

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — Uses existing React Router, URLSearchParams, and established hooks
- Architecture: HIGH — Patterns derived from existing codebase flows
- Pitfalls: MEDIUM — Based on common state management issues; specific pitfalls may emerge during implementation

**Research date:** 2026-03-07
**Valid until:** 60 days (stable patterns; URL and navigation semantics don't change rapidly)
