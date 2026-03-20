# Phase 59: Client Documentation - Research

**Researched:** 2026-03-07
**Domain:** Client-side analysis hooks and state management
**Confidence:** HIGH

## Summary

This phase documents the client-side systems for job analysis in Resume Hub:

1. **Analysis Hooks** - `useSharedJobAnalysis` hook provides canonical saved-job analysis state
2. **State Model** - Five explicit states: loading, refreshing, empty, error, success
3. **API Integration** - RTK Query (`jobsApi`) handles server communication
4. **Component Data Flow** - `JobAnalysisView` demonstrates consumption patterns

The system uses Redux Toolkit Query (RTK Query) for server state management, with a well-designed normalization pattern that distinguishes between initial loading and background refreshing.

**Primary recommendation:** Document the hook's state normalization pattern, the skipToken pattern for conditional queries, and how components consume the explicit state buckets.

<phase_requirements>

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| DOCS-04 | Analysis hooks — Document useSharedJobAnalysis hook, state management patterns, entry points | `useSharedJobAnalysis.ts` (lines 50-98) normalizes RTK Query state into explicit buckets |
| DOCS-05 | State model — Document loading/empty/error/retry states, how analysis data flows through components | `AnalysisState` type (lines 5-10) defines 5 explicit states; `JobAnalysisView.tsx` (lines 71-219) shows consumption |

</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Redux Toolkit (RTK) | Latest | State management | Industry standard for React state |
| RTK Query | Latest | Server state caching | Built into RTK, replaces SWR/React Query |
| React Redux | Latest | React bindings | Official React bindings for Redux |
| TypeScript | Latest | Type safety | Project requirement |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Zod | Latest | Schema validation | Shared schemas between client/server |
| MUI | Latest | UI components | MatchGauge, MatchBreakdown components |

### Data Types
| File | Purpose |
|------|---------|
| `shared/src/analysis.schema.ts` | JobAnalysis, MatchedKeyword, MissingKeyword types |
| `client/src/features/jobs/jobsApi.ts` | RTK Query API definition |
| `client/src/services/rtk.ts` | Base query with auth headers |

## Architecture Patterns

### Recommended Project Structure

```
client/src/
├── features/
│   └── jobs/
│       ├── jobsApi.ts           # RTK Query API definition
│       ├── hooks/
│       │   └── useSharedJobAnalysis.ts  # Canonical analysis hook
│       └── components/
│           └── JobAnalysisView.tsx       # Example consumer
├── services/
│   └── rtk.ts                   # Base query with auth
└── app/
    └── hooks.ts                 # Typed useDispatch/useSelector
```

### Pattern 1: useSharedJobAnalysis Hook

**What:** Canonical hook for fetching saved-job analysis with normalized state

**When to use:** Any component that needs job analysis data

**Key behaviors:**
- Uses `skipToken` pattern when `jobId` is missing (avoids "empty string args")
- Distinguishes initial loading (`isLoading`) from background refresh (`isFetching`)
- Treats null/undefined responses as empty state, not errors
- Exposes `refetch` for manual retry

**State Normalization:**
```typescript
// Source: client/src/features/jobs/hooks/useSharedJobAnalysis.ts (lines 72-86)
const state: AnalysisState = (() => {
  if (isLoading) {
    return { status: 'loading' };
  }
  if (isFetching) {
    return { status: 'refreshing' };
  }
  if (isError) {
    return { status: 'error', error };
  }
  if (data === null || data === undefined) {
    return { status: 'empty' };
  }
  return { status: 'success', data };
})();
```

### Pattern 2: Analysis State Model

**What:** Five explicit state buckets for clear UI handling

**When to use:** Understanding how to render analysis UI

**State Types:**
```typescript
// Source: client/src/features/jobs/hooks/useSharedJobAnalysis.ts (lines 5-10)
export type AnalysisState =
  | { status: 'loading' }           // Initial load in progress
  | { status: 'refreshing' }       // Background refresh in progress
  | { status: 'empty' }             // No data available (null/undefined)
  | { status: 'error'; error: unknown }  // API error occurred
  | { status: 'success'; data: JobAnalysis };  // Data available
```

**Return Interface:**
```typescript
// Source: client/src/features/jobs/hooks/useSharedJobAnalysis.ts (lines 19-36)
export interface UseSharedJobAnalysisResult {
  data: JobAnalysis | null;
  state: AnalysisState;
  isLoading: boolean;        // Initial load
  isRefreshing: boolean;     // Background refresh
  isError: boolean;
  error: unknown;
  refetch: () => void;
  isFetching: boolean;
}
```

### Pattern 3: RTK Query API Integration

**What:** RTK Query endpoint definition for analysis

**When to use:** Understanding how data is fetched

**API Definition:**
```typescript
// Source: client/src/features/jobs/jobsApi.ts (lines 51-54)
getJobAnalysis: builder.query<JobAnalysis, string>({
  query: (id) => `/jobs/${id}/analysis`,
  providesTags: (_, __, id) => [{ type: 'Job' as const, id: `analysis-${id}` }],
}),
```

**Base Query with Auth:**
```typescript
// Source: client/src/services/rtk.ts (lines 7-16)
const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE,
  prepareHeaders: (headers) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});
```

### Pattern 4: Component Data Flow

**What:** How JobAnalysisView consumes the hook

**When to use:** Building new analysis components

**Consumption Pattern:**
```typescript
// Source: client/src/features/jobs/components/JobAnalysisView.tsx (lines 37-41)
const { state, data: analysis, refetch } = useSharedJobAnalysis({
  jobId: job.id,
  skip: !job.id || !job.jobDescription,
});

// Render based on state.status
switch (state.status) {
  case 'loading': return <CircularProgress />;
  case 'error': return <Alert action={<Button onClick={refetch}>Retry</Button>} />;
  case 'empty': return <Alert>No analysis available</Alert>;
  case 'refreshing':
  case 'success': return <AnalysisContent analysis={analysis} />;
}
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Server state management | Custom fetch + useState | RTK Query | Caching, deduping, background refetch built-in |
| Auth headers | Manual token management | RTK fetchBaseQuery prepareHeaders | Centralized, consistent |
| Loading states | Multiple booleans | Explicit state buckets | Clear UI contract, no boolean confusion |
| Null vs error | Treating null as error | Empty state bucket | Null is valid "no data" case |

**Key insight:** RTK Query's `skipToken` pattern is the canonical way to conditionally skip queries. Never use empty strings as query arguments.

## Common Pitfalls

### Pitfall 1: Confusing isLoading vs isFetching
**What goes wrong:** UI shows loading spinner during background refreshes
**Why it happens:** RTK Query has two loading flags with different semantics
**How to avoid:** Use `isLoading` for initial load, `isRefreshing` (isFetching && !isLoading) for background
**Warning signs:** Spinner appears on pull-to-refresh

### Pitfall 2: Not Handling Empty State
**What goes wrong:** Null responses treated as errors or unhandled
**Why it happens:** Null is valid "no analysis yet" response
**How to avoid:** Explicit empty state bucket in normalization
**Warning signs:** Error UI when no analysis exists yet

### Pitfall 3: Using Empty String as Query Arg
**What goes wrong:** RTK Query treats empty string as valid arg, causing 404
**Why it happens:** Forgetting the skipToken pattern
**How to avoid:** Use `skipToken` when ID is missing
```typescript
const queryArg = jobId && !skip ? jobId : skipToken;
```

### Pitfall 4: Missing Error Retry
**What goes wrong:** Users stuck on error state with no way to recover
**Why it happens:** Not exposing refetch to UI
**How to avoid:** Always expose refetch in error UI with retry button

## Code Examples

### Example 1: Basic Hook Usage
```typescript
// Source: client/src/features/jobs/hooks/useSharedJobAnalysis.ts (line 50)
const { state, data, refetch } = useSharedJobAnalysis({
  jobId: job.id,
});
```

### Example 2: Conditional Skip
```typescript
// Source: client/src/features/jobs/hooks/useSharedJobAnalysis.ts (lines 53-57)
const { jobId, skip = false } = options;
const queryArg = jobId && !skip ? jobId : skipToken;
```

### Example 3: State Switch in Component
```typescript
// Source: client/src/features/jobs/components/JobAnalysisView.tsx (lines 71-78)
const renderAnalysisContent = () => {
  switch (state.status) {
    case 'loading':
      return <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}><CircularProgress /></Box>;
    case 'error':
      return <Alert severity="error" action={<Button onClick={refetch}>Retry</Button>}>Failed to load</Alert>;
    // ... other states
  }
};
```

### Example 4: API Endpoint
```typescript
// Source: client/src/features/jobs/jobsApi.ts (lines 51-54)
getJobAnalysis: builder.query<JobAnalysis, string>({
  query: (id) => `/jobs/${id}/analysis`,
  providesTags: (_, __, id) => [{ type: 'Job', id: `analysis-${id}` }],
}),
```

### Example 5: Analysis Data Structure
```typescript
// Source: shared/src/analysis.schema.ts (lines 154-170)
export const JobAnalysisSchema = z.object({
  score: z.number().int().min(0).max(100),
  summary: z.string(),
  matched: z.array(MatchedKeywordSchema),
  missing: z.array(MissingKeywordSchema),
  suggestions: z.array(SuggestionSchema),
  breakdown: z.array(BreakdownGroupSchema),
  keywords: z.array(z.object({...})),
});
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Multiple boolean flags | Explicit state buckets | v3.0 | Clear UI contract |
| Custom fetch + useState | RTK Query | v3.0 | Caching, deduping built-in |
| Null as error | Empty state bucket | v3.0 | Correct null handling |
| Empty string args | skipToken pattern | v3.0 | Proper conditional queries |

**Deprecated/outdated:**
- useState + useEffect for server data: Replaced by RTK Query
- Manual loading spinners: Replaced by state-based rendering

## Open Questions

1. **Should we document MatchGauge/MatchBreakdown components?**
   - What we know: These are UI components that render analysis data
   - What's unclear: Whether they need dedicated documentation
   - Recommendation: Reference them in the API consumption section

2. **How does tailing flow interact with analysis?**
   - What we know: JobAnalysisView navigates to `/resumes/build` with job/resume params
   - What's unclear: End-to-end flow details
   - Recommendation: Document as integration flow in Phase 60

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest |
| Config file | client/vitest.config.ts |
| Quick run command | `npm run test -- client/src/features/jobs/hooks/__tests__/useSharedJobAnalysis.test.tsx` |
| Full suite command | `npm run test -- client/src` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| DOCS-04 | Analysis hooks documented | Manual review | N/A | N/A |
| DOCS-05 | State model documented | Manual review | N/A | N/A |

### Sampling Rate
- **Per task commit:** N/A (documentation task)
- **Per wave merge:** Review all docs for accuracy
- **Phase gate:** Both success criteria documented

### Wave 0 Gaps
- None — existing test infrastructure covers hook verification

## Sources

### Primary (HIGH confidence)
- `client/src/features/jobs/hooks/useSharedJobAnalysis.ts` - Main analysis hook
- `client/src/features/jobs/jobsApi.ts` - RTK Query API
- `client/src/services/rtk.ts` - Base query configuration
- `client/src/features/jobs/components/JobAnalysisView.tsx` - Component consumption
- `client/src/features/jobs/hooks/__tests__/useSharedJobAnalysis.test.tsx` - Hook tests
- `shared/src/analysis.schema.ts` - Type definitions

### Secondary (MEDIUM confidence)
- Phase 58 research for server-side context

### Tertiary (LOW confidence)
- None needed — primary sources are authoritative

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All libraries are documented in code
- Architecture: HIGH - Patterns clear from code and tests
- Pitfalls: HIGH - Based on comprehensive test coverage

**Research date:** 2026-03-07
**Valid until:** 30 days (documentation task, stable codebase)
