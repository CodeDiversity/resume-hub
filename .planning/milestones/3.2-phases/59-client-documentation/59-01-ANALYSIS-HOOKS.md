# Analysis Hooks Documentation

This document provides developer guidance for the canonical `useSharedJobAnalysis` hook, including usage patterns, type definitions, and RTK Query integration.

---

## Hook Overview

The `useSharedJobAnalysis` hook is the canonical way to fetch saved-job analysis data in Resume Hub. It wraps RTK Query's `useGetJobAnalysisQuery` and normalizes the complex RTK Query state into five explicit, easy-to-handle buckets.

**When to use this hook:**
- Any component that needs to display job analysis data
- When you need the normalized state model for clean conditional rendering
- When you want built-in support for loading, refreshing, empty, and error states

**Key behaviors:**
- Uses `skipToken` pattern when `jobId` is missing
- Distinguishes initial loading (`isLoading`) from background refresh (`isRefreshing`)
- Treats null/undefined responses as empty state, not errors
- Exposes `refetch` for manual retry

---

## Function Signature

### Options Interface

```typescript
export interface UseSharedJobAnalysisOptions {
  /** The job ID to fetch analysis for */
  jobId?: string;
  /** Skip the query if jobId is not provided */
  skip?: boolean;
}
```

### Return Value Interface

```typescript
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

### Hook Declaration

```typescript
export function useSharedJobAnalysis(
  options: UseSharedJobAnalysisOptions,
): UseSharedJobAnalysisResult;
```

---

## Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `jobId` | `string` | No | The ID of the job to fetch analysis for. If not provided, the query will be skipped. |
| `skip` | `boolean` | No | When `true`, skips the query even if `jobId` is provided. Defaults to `false`. |

---

## Return Values

| Value | Type | Description |
|-------|------|-------------|
| `data` | `JobAnalysis \| null` | The analysis data if available, or `null` if no data exists |
| `state` | `AnalysisState` | Normalized state object - see State Model below |
| `isLoading` | `boolean` | `true` during initial load (first time fetching) |
| `isRefreshing` | `boolean` | `true` during background refresh (subsequent fetches) |
| `isError` | `boolean` | `true` if the API request failed |
| `error` | `unknown` | The raw error object from the failed request |
| `refetch` | `() => void` | Function to manually retry the request |
| `isFetching` | `boolean` | `true` if any fetch is in progress (including initial load and refresh) |

---

## State Model

The hook normalizes RTK Query state into five explicit buckets:

```typescript
export type AnalysisState =
  | { status: 'loading' }           // Initial load in progress
  | { status: 'refreshing' }       // Background refresh in progress
  | { status: 'empty' }             // No data available (null/undefined response)
  | { status: 'error'; error: unknown }  // API error occurred
  | { status: 'success'; data: JobAnalysis };  // Data available
```

### State Transition Logic

The state is computed in this order:

1. **loading**: `isLoading` is true (first fetch)
2. **refreshing**: `isFetching` is true but `isLoading` is false (background refresh)
3. **error**: `isError` is true (API failure)
4. **empty**: `data` is null or undefined (valid "no data" response)
5. **success**: All other cases (data available)

---

## Basic Usage

### Minimal Setup

```typescript
import { useSharedJobAnalysis } from '@/features/jobs/hooks/useSharedJobAnalysis';
import { Box, CircularProgress, Alert, Typography } from '@mui/material';
import type { Job } from '@/services/jobs';

function JobAnalysisDisplay({ job }: { job: Job }) {
  const { state, data, refetch } = useSharedJobAnalysis({
    jobId: job.id,
  });

  switch (state.status) {
    case 'loading':
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      );

    case 'error':
      return (
        <Alert severity="error" action={<Button onClick={refetch}>Retry</Button>}>
          Failed to load analysis: {state.error}
        </Alert>
      );

    case 'empty':
      return <Alert severity="info">No analysis available for this job</Alert>;

    case 'refreshing':
    case 'success':
      return (
        <Box>
          <Typography variant="h6">
            Match Score: {state.data?.score ?? data?.score}%
          </Typography>
          {/* Render analysis content */}
        </Box>
      );
  }
}
```

---

## Conditional Queries

### The skipToken Pattern

**Critical**: Use `skipToken` (not empty strings) when you need to conditionally skip a query. RTK Query treats empty strings as valid query arguments, which would cause a 404 error.

The `useSharedJobAnalysis` hook handles this internally:

```typescript
// Inside the hook (lines 53-57 of useSharedJobAnalysis.ts)
const { jobId, skip = false } = options;

// Use skipToken pattern to avoid empty string args
const queryArg = jobId && !skip ? jobId : skipToken;
```

When using the hook with conditional jobId:

```typescript
function JobAnalysisWrapper({ job }: { job: Job | null }) {
  // This is safe - the hook uses skipToken internally when jobId is undefined
  const { state, data } = useSharedJobAnalysis({
    jobId: job?.id,  // undefined is handled correctly
    skip: !job || !job.jobDescription,  // Optional explicit skip
  });

  // Render based on state...
}
```

**Why skipToken matters:**
- Empty string as query argument causes RTK Query to make a request to `/jobs//analysis` (double slash)
- This typically results in a 404 error from the server
- `skipToken` tells RTK Query to skip the request entirely

---

## RTK Query Integration

### How the Hook Wraps RTK Query

The hook wraps `useGetJobAnalysisQuery` from the jobsApi:

```typescript
// Source: client/src/features/jobs/jobsApi.ts (lines 51-54)
getJobAnalysis: builder.query<JobAnalysis, string>({
  query: (id) => `/jobs/${id}/analysis`,
  providesTags: (_, __, id) => [{ type: 'Job' as const, id: `analysis-${id}` }],
}),
```

### Understanding providesTags

The `providesTags` configuration enables RTK Query's caching:

- When the query succeeds, the result is cached with tag `{ type: 'Job', id: 'analysis-{jobId}' }`
- When other mutations (like updateJob) invalidate the 'Job' tag, this query will automatically refetch

### Base Query with Authentication

The base query automatically includes auth headers:

```typescript
// Source: client/src/services/rtk.ts (lines 7-16)
const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE,
  prepareHeaders: (headers) => {
    const token = localauth_token');
    if (token)Storage.getItem(' {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});
```

---

## Code References

### Source Files

| File | Purpose | Relevant Lines |
|------|---------|----------------|
| `client/src/features/jobs/hooks/useSharedJobAnalysis.ts` | Main hook implementation | 50-98 |
| `client/src/features/jobs/jobsApi.ts` | RTK Query API definition | 51-54 |
| `client/src/services/rtk.ts` | Base query with auth | 7-16 |
| `shared/src/analysis.schema.ts` | JobAnalysis type definitions | 154-170 |

### Key Implementation Details

**State normalization (lines 72-86 of useSharedJobAnalysis.ts):**
```typescript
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

**skipToken usage (lines 53-57 of useSharedJobAnalysis.ts):**
```typescript
const { jobId, skip = false } = options;
const queryArg = jobId && !skip ? jobId : skipToken;
```

---

## Common Patterns

### Using isRefreshing for Background Updates

```typescript
function JobAnalysisCard({ job }: { job: Job }) {
  const { state, data, isRefreshing, refetch } = useSharedJobAnalysis({
    jobId: job.id,
  });

  return (
    <Card>
      <CardContent>
        {/* Show subtle indicator during background refresh */}
        {isRefreshing && <LinearProgress sx={{ mb: 1 }} />}

        {state.status === 'success' && (
          <>
            <Typography variant="h4">{state.data.score}%</Typography>
            <Typography color="text.secondary">
              {state.data.summary}
            </Typography>
          </>
        )}
      </CardContent>
    </Card>
  );
}
```

### Manual Refetch with Error Handling

```typescript
function JobAnalysisWithRetry({ jobId }: { jobId: string }) {
  const { state, refetch } = useSharedJobAnalysis({ jobId });

  if (state.status === 'error') {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={refetch}>
            Retry
          </Button>
        }
      >
        Failed to load job analysis
      </Alert>
    );
  }

  // ... rest of component
}
```

---

## Best Practices

1. **Always use the normalized `state` object** - Avoid checking individual booleans; use the state switch pattern
2. **Handle all five states explicitly** - Don't skip empty or refreshing states
3. **Use skipToken via the hook** - Don't pass empty strings manually
4. **Expose refetch in error UI** - Always give users a way to retry
5. **Use isRefreshing for background updates** - Show subtle indicators, not full loaders

---

## Related Documentation

- [JobAnalysisView Component](client/src/features/jobs/components/JobAnalysisView.tsx) - Example consumer component
- [REST API Endpoints](.planning/phases/60-api-documentation/60-01-PLAN.md) - Server-side API contracts
- [Integration Flows](.planning/phases/60-api-documentation/60-02-PLAN.md) - Entry to Analysis flow documentation
