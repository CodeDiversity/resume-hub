# Analysis State Model Documentation

**Phase:** 59-client-documentation
**Plan:** 59-02
**Purpose:** Document the five explicit state buckets, state normalization, and how components consume the hook's state.

---

## State Model Overview

The Resume Hub client uses an **explicit state bucket pattern** to handle job analysis data lifecycle. Instead of relying on multiple boolean flags (isLoading, isError, isEmpty), the system normalizes RTK Query state into five discrete states that provide clear UI contract.

### Why Five States?

RTK Query provides several flags: `isLoading` (initial fetch), `isFetching` (background refetch), `isError` (API failure), and raw `data`. A naive implementation might check these booleans at render time, leading to:
- Confusing loading spinners during background refreshes
- Null responses being treated as errors
- Missing error recovery paths

The explicit bucket pattern solves these by normalizing all states upfront, giving components a single `state.status` value to switch on.

---

## State Type Definition

```typescript
// Source: client/src/features/jobs/hooks/useSharedJobAnalysis.ts (lines 5-10)
export type AnalysisState =
  | { status: 'loading' }           // Initial load in progress
  | { status: 'refreshing' }        // Background refresh in progress
  | { status: 'empty' }             // No data available (null/undefined)
  | { status: 'error'; error: unknown }  // API error occurred
  | { status: 'success'; data: JobAnalysis };  // Data available
```

### Return Interface

```typescript
// Source: client/src/features/jobs/hooks/useSharedJobAnalysis.ts (lines 19-36)
export interface UseSharedJobAnalysisResult {
  /** The analysis data if available */
  data: JobAnalysis | null;
  /** The current normalized state */
  state: AnalysisState;
  /** Whether the query is currently loading (initial load) */
  isLoading: boolean;
  /** Whether the query is currently refreshing (subsequent load) */
  isRefreshing: boolean;
  /** Whether there was an error */
  isError: boolean;
  /** The raw error object if present */
  error: unknown;
  /** Function to retry/refetch the analysis */
  refetch: () => void;
  /** Whether the query is currently fetching */
  isFetching: boolean;
}
```

---

## State Transitions

### When Each State Occurs

| State | Trigger Condition | UI Implication |
|-------|-------------------|----------------|
| `loading` | `isLoading === true` (first fetch in progress) | Show full-page spinner |
| `refreshing` | `isFetching === true && isLoading === false` (background refetch) | Show inline progress indicator |
| `empty` | `data === null || data === undefined` (valid "no data" case) | Show informational message |
| `error` | `isError === true` (API failure) | Show error with retry option |
| `success` | `data` exists with valid JobAnalysis | Render analysis content |

### State Flow Diagram

```
                    ┌─────────────────────────────────────┐
                    │         Query Initiated            │
                    └──────────────┬──────────────────────┘
                                   │
                    ┌──────────────▼──────────────────────┐
                    │         isLoading = true?          │
                    └──────────────┬──────────────────────┘
                                   │
              ┌────────────────────┴────────────────────┐
              │                                         │
         YES (initial load)                        NO (background)
              │                                         │
              ▼                                         ▼
    ┌─────────────────┐                      ┌─────────────────┐
    │ status: loading │                      │ isFetching = ?  │
    └─────────────────┘                      └────────┬────────┘
                                                        │
                                               ┌────────┴────────┐
                                               │                 │
                                          YES               NO
                                               │                 │
                                               ▼                 ▼
                                     ┌──────────────┐  ┌──────────────┐
                                     │   success/   │  │    isError   │
                                     │   refreshing │  │     = true?  │
                                     └──────────────┘  └───────┬──────┘
                                                                  │
                                                           ┌──────┴──────┐
                                                           │             │
                                                      YES            NO
                                                           │             │
                                                           ▼             ▼
                                                  ┌───────────┐ ┌───────────┐
                                                  │   error   │ │   empty   │
                                                  └───────────┘ └───────────┘
```

---

## State Normalization

The hook converts RTK Query's multiple flags into a single `AnalysisState` object using an IIFE (Immediately Invoked Function Expression):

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

### Key Distinctions

1. **loading vs refreshing:** `isLoading` is true only for the first fetch. Subsequent refetches set `isFetching` to true while `isLoading` is false.

2. **empty vs error:** A null/undefined response is not an error—it's a valid "no analysis yet" state. This distinction is critical because users shouldn't see error UI when no analysis has been generated.

3. **The skipToken pattern:** When no jobId is provided, the hook uses RTK Query's `skipToken` to skip the request entirely:
   ```typescript
   // Source: client/src/features/jobs/hooks/useSharedJobAnalysis.ts (lines 55-57)
   const queryArg = jobId && !skip ? jobId : skipToken;
   ```

---

## Component Data Flow

### Hook Usage in Component

```typescript
// Source: client/src/features/jobs/components/JobAnalysisView.tsx (lines 37-41)
const { state, data: analysis, refetch } = useSharedJobAnalysis({
  jobId: job.id,
  // Skip if no job description - this is a valid "empty" case
  skip: !job.id || !job.jobDescription,
});
```

### State Switch Pattern

Components consume the normalized state using a switch statement on `state.status`:

```typescript
// Source: client/src/features/jobs/components/JobAnalysisView.tsx (lines 71-219)
const renderAnalysisContent = () => {
  switch (state.status) {
    case 'loading':
      return (
        <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
          <CircularProgress />
        </Box>
      );
    case 'error':
      return (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => refetch()}
              startIcon={<RefreshIcon />}
            >
              Retry
            </Button>
          }
        >
          Failed to load match analysis. Please ensure your profile is complete.
        </Alert>
      );
    case 'empty':
      return (
        <Alert severity="info" sx={{ mb: 3 }}>
          No analysis available. The analysis may still be processing or the job
          description may need to be re-parsed.
        </Alert>
      );
    case 'refreshing':
    case 'success':
      // Both states render content; refreshing shows inline spinner
      return (
        <Box sx={{ mb: 4 }}>
          {state.status === 'refreshing' && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
              <CircularProgress size={24} />
            </Box>
          )}
          {analysis && (
            // Render analysis components
            <AnalysisContent analysis={analysis} />
          )}
        </Box>
      );
  }
};
```

### Key Observation: Combined Case

The `refreshing` and `success` states share the same rendering logic because both have valid data. The difference is that `refreshing` shows an inline progress indicator while maintaining the existing UI.

---

## State Handling Best Practices

### 1. Always Handle All Cases

```typescript
// BAD: Missing case handling
switch (state.status) {
  case 'success':
    return <Content data={state.data} />;
  // What about loading, error, empty?
}

// GOOD: Exhaustive switch
switch (state.status) {
  case 'loading':
    return <Spinner />;
  case 'refreshing':
    return <Content data={data}><InlineSpinner /></Content>;
  case 'empty':
    return <EmptyMessage />;
  case 'error':
    return <ErrorMessage error={state.error} />;
  case 'success':
    return <Content data={state.data} />;
}
```

### 2. Use TypeScript for Exhaustiveness

The `AnalysisState` union type enables TypeScript to warn when cases are missing:

```typescript
function handleState(state: AnalysisState) {
  // TypeScript error if any case is not handled
  switch (state.status) {
    case 'loading': break;
    case 'refreshing': break;
    case 'empty': break;
    case 'error': break;
    case 'success': break;
  }
}
```

### 3. Access Data Correctly by State

```typescript
// Safe access patterns
if (state.status === 'success') {
  // TypeScript knows state.data exists here
  console.log(state.data.score);
}

if (state.status === 'error') {
  // TypeScript knows state.error exists here
  console.error(state.error);
}
```

---

## Error Recovery

### Exposing refetch

The hook exposes the `refetch` function from RTK Query, enabling manual retry:

```typescript
// Source: client/src/features/jobs/hooks/useSharedJobAnalysis.ts (line 33)
refetch: () => void;
```

### Retry Button Pattern

Always expose a retry mechanism in error UI:

```typescript
case 'error':
  return (
    <Alert
      severity="error"
      action={
        <Button onClick={() => refetch()} startIcon={<RefreshIcon />}>
          Retry
        </Button>
      }
    >
      Failed to load match analysis.
    </Alert>
  );
```

### Why Manual Retry Matters

- Network errors may be transient
- Users may need to complete their profile before analysis works
- Provides better UX than automatic-only retry attempts

---

## Code References

### Primary Files

| File | Lines | Purpose |
|------|-------|---------|
| `client/src/features/jobs/hooks/useSharedJobAnalysis.ts` | 5-10 | AnalysisState type definition |
| `client/src/features/jobs/hooks/useSharedJobAnalysis.ts` | 19-36 | UseSharedJobAnalysisResult interface |
| `client/src/features/jobs/hooks/useSharedJobAnalysis.ts` | 72-86 | State normalization logic |
| `client/src/features/jobs/hooks/useSharedJobAnalysis.ts` | 50-98 | Full hook implementation |
| `client/src/features/jobs/components/JobAnalysisView.tsx` | 37-41 | Hook consumption in component |
| `client/src/features/jobs/components/JobAnalysisView.tsx` | 71-219 | State switch rendering pattern |

### Related Files

| File | Purpose |
|------|---------|
| `client/src/features/jobs/jobsApi.ts` | RTK Query API definition |
| `client/src/services/rtk.ts` | Base query with auth headers |
| `shared/src/analysis.schema.ts` | JobAnalysis type definitions |

---

## Summary

The analysis state model provides:

1. **Five explicit states** - Clear UI contract without boolean confusion
2. **State normalization** - Converts RTK Query flags to simple status value
3. **Component-friendly API** - Switch statement handles all cases
4. **Error recovery** - refetch exposed for manual retry
5. **Type safety** - TypeScript ensures exhaustive handling

This pattern is recommended for any server data consumption in Resume Hub components.
