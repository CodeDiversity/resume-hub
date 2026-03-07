# Phase 54: Shared Client Analysis Entry Path - Research

**Researched:** 2026-03-06
**Domain:** React 19 client-state convergence for saved-job analysis, RTK Query cache ownership, React Router 7 route-driven analysis entry
**Confidence:** HIGH

## User Constraints

No phase-specific `CONTEXT.md` exists for Phase 54, so there are no additional locked decisions beyond roadmap, Phase 53 outputs, and the project requirements/state files.

## Summary

Phase 54 should converge saved-job analysis on the client the same way Phase 53 converged it on the server: one canonical route target, one canonical query path, and one canonical UI state model. The current drift is explicit in the codebase. The job detail analysis tab already uses `jobsApi.useGetJobAnalysisQuery(job.id)` against `GET /jobs/:id/analysis`, while `/jobs/:id/parse` still uses `useJDParser()` plus `client/src/services/parser.ts`, which manually `fetch`es `POST /parser/analyze`, stores its own loading/error/data state, and remaps the canonical payload into a second client model. That is exactly the duplicate client analysis path this phase should remove.

Use the existing repo stack, not a new one: React Router 7 for route ownership, RTK Query inside the existing `jobsApi` slice for server state and cache identity, and the shared `JobAnalysis` contract from `@shared/analysis.schema`. Current React guidance still warns that direct data fetching in effects/manual hooks is a low-level escape hatch because it does not give preloading or cache behavior by default, while Redux guidance continues to recommend RTK Query as the default Redux data-fetching layer and recommends one API slice per base URL. For this codebase, the correct move is not TanStack Query, not another `createApi`, and not another custom `useState` fetch hook.

**Primary recommendation:** Make one route-owned analysis screen the canonical destination for every supported analysis entry point, back it with one shared hook that wraps `jobsApi.useGetJobAnalysisQuery`, and reduce `/jobs/:id/parse` to navigation-only compatibility behavior or remove it once all entry points target the canonical analysis route.

## Standard Stack

### Core

- [HIGH] Use the existing **React 19.2 + React Router 7.13 + RTK Query 2.11** stack already installed in this repo. Source: [client/package.json](/Users/michaelrobert/Documents/GitHub/resume-hub/client/package.json)
- [HIGH] Use **one RTK Query API slice per base URL**, not a new data-fetching store for analysis. Official Redux Toolkit guidance says to keep one API slice per base URL so invalidation and cache behavior stay unified. Sources: <https://redux-toolkit.js.org/rtk-query/api/createApi>, <https://redux-toolkit.js.org/rtk-query/overview>
- [HIGH] Use **`jobsApi.getJobAnalysis`** as the only canonical client fetch for saved-job analysis. It already targets `GET /jobs/:id/analysis`, which Phase 53 established as the canonical server contract. Sources:
  [jobsApi.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/jobs/jobsApi.ts)
  [jobs.controller.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/jobs/jobs.controller.ts)
- [HIGH] Use the shared **`JobAnalysis` zod-inferred type** from `@shared/analysis.schema` as the only analysis data model on the client. Source: [analysis.schema.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/shared/src/analysis.schema.ts)
- [HIGH] Use **React Router route ownership** for the analysis screen so entry-point convergence is URL-driven rather than component-local tab state. React Router’s current docs still define nested routes plus `<Outlet />` as the standard pattern for shared parent/child UI. Sources: <https://reactrouter.com/start/declarative/routing>, <https://reactrouter.com/api/components/Outlet>

### Standard Implementation Choice

- [HIGH] Add one shared client hook, for example `useSharedJobAnalysis(jobId)`, that is the only place allowed to read analysis query state for saved jobs.
- [HIGH] That hook should wrap **`useGetJobAnalysisQuery`** and return normalized state buckets for `loading`, `empty`, `error`, `success`, and `retry`.
- [HIGH] Use **`skipToken`** when `jobId` is absent instead of passing empty strings. This avoids creating meaningless cache entries for invalid args. Source: <https://redux-toolkit.js.org/rtk-query/api/created-api/hooks#skiptoken>
- [HIGH] Drive entry convergence through **one canonical analysis route**, preferably `/jobs/:id/analysis`, and either:
  - render that route from a nested child under the job detail shell, or
  - redirect `/jobs/:id/parse` to the canonical analysis route during migration.
- [HIGH] Keep retry behavior on the canonical query by exposing RTK Query’s **`refetch`** from the shared hook rather than rebuilding retry state manually.
- [MEDIUM] If an entry point needs on-demand loading semantics during migration, use RTK Query’s **lazy query hooks with `preferCacheValue`** instead of a second `fetch` wrapper. Source: <https://redux-toolkit.js.org/rtk-query/api/created-api/hooks#uselazyquery>

### SOTA vs Stale Assumptions

- [HIGH] Current React guidance does **not** treat `useEffect + fetch + local state` as the preferred server-state architecture. It is documented as a manual fallback with notable downsides around caching and waterfalls. Source: <https://react.dev/reference/react/useEffect>
- [HIGH] Current Redux guidance still recommends **RTK Query as the default Redux approach for data fetching and caching**. Source: <https://redux.js.org/usage/side-effects-approaches>
- [MEDIUM] React Router 7’s newer data APIs exist, but this phase should **not** migrate the app’s data architecture to loaders/actions just to solve analysis convergence. The repo already owns client server-state through RTK Query, and React Router 7 is explicitly non-breaking for existing usage. Sources: <https://reactrouter.com/>, <https://reactrouter.com/api/components/Routes>

## Architecture Patterns

### 1. Canonical Route, Multiple Entry Points

- [HIGH] Define one canonical analysis destination route and make every supported analysis entry point navigate there.
- [HIGH] Treat all other entry paths as entry shims, not as separate screens with their own state ownership.
- [HIGH] Prefer route-driven screen selection over local tab state so the analysis view is deep-linkable, directly reloadable, and origin-agnostic.

Use this shape:
1. User clicks any supported analysis entry point.
2. Router resolves to the same analysis route for that job.
3. The analysis route renders the same screen component.
4. That screen calls the same shared hook.
5. The hook calls the same RTK Query endpoint with the same job id.

This is the cleanest way to satisfy ANLY-01 and avoid duplicate state models for the same job.

### 2. Single Query Owner Hook

- [HIGH] Wrap `useGetJobAnalysisQuery` in one shared hook and keep all state normalization there.
- [HIGH] Normalize `null` analysis payloads into an explicit `empty` state, not a generic error state.
- [HIGH] Surface the RTK Query booleans intentionally. RTK Query documents separate derived states such as `isLoading` and `isFetching`; use those instead of collapsing everything into one boolean. Source: <https://redux-toolkit.js.org/rtk-query/usage/queries>

Use this split:
1. Router owns the job id.
2. Shared hook owns the analysis query state.
3. Screen component owns presentation only.
4. Presentational subcomponents receive already-normalized data/state.

### 3. Query Cache Identity by Endpoint + Job ID

- [HIGH] Keep cache identity tied to the existing `jobsApi.getJobAnalysis(jobId)` endpoint.
- [HIGH] Do not create a parallel cache with manual `useState`, a new `createApi`, or a second query library.
- [HIGH] RTK Query cache keys are based on endpoint plus serialized arguments; using the same endpoint and same `jobId` gives one cache record for that analysis payload. Source: <https://redux-toolkit.js.org/rtk-query/usage/cache-behavior>

This is the core reliability pattern for “same job, same analysis state model”.

### 4. Compatibility Strangler on the Legacy Parse Route

- [HIGH] Reduce `/jobs/:id/parse` from “second analysis client” to “legacy entry path that routes to the canonical analysis screen”.
- [HIGH] If temporary compatibility is required, keep it at the routing edge only.
- [HIGH] The legacy path must stop owning:
  - custom loading state,
  - custom error state,
  - custom retry behavior,
  - custom response mapping.

The existing `useJDParser()` and `client/src/services/parser.ts` should be treated as migration debt, not as a valid second client architecture.

### 5. Explicit UI State Matrix

- [HIGH] Implement a single shared state matrix for all entry points:
  - `loading`: initial request in flight with no data yet
  - `refreshing`: background refetch with stale data visible
  - `empty`: job exists but has no analyzable description or server returned `null`
  - `error`: request failed
  - `success`: canonical payload present
- [HIGH] The retry action for `error` must call the same query `refetch`.
- [HIGH] Empty state copy should be identical wherever analysis is opened.

This follows RTK Query’s derived-query-state model and directly addresses RELY-01.

## Don't Hand-Roll

- [HIGH] Do not hand-roll a second analysis fetch hook with `useState`, `useEffect`, and `fetch`. React explicitly documents direct effect fetching as a manual fallback with cache/preload downsides. Source: <https://react.dev/reference/react/useEffect>
- [HIGH] Do not hand-roll a second compatibility analysis model like `KeywordAnalysis` for saved-job analysis. Use `JobAnalysis` from `@shared/analysis.schema` end to end.
- [HIGH] Do not hand-roll response remapping in `client/src/services/parser.ts` as a permanent path.
- [HIGH] Do not hand-roll duplicate retry state. Use RTK Query query state plus `refetch`.
- [HIGH] Do not hand-roll route selection with component-local `currentTab` state if the screen must be reachable from multiple entry points. Use router state.
- [HIGH] Do not hand-roll a new `createApi` slice for analysis. Official RTK Query guidance is one API slice per base URL. Sources: <https://redux-toolkit.js.org/rtk-query/api/createApi>, <https://redux-toolkit.js.org/rtk-query/overview>
- [MEDIUM] Do not hand-roll search-param mutation logic if route state is needed. Use React Router APIs such as `useSearchParams` or explicit route paths. Source: <https://reactrouter.com/api/hooks/useSearchParams>

## Common Pitfalls

- [HIGH] **Keeping two client state owners alive.**
  `JobAnalysisView` already reads RTK Query while `ParseJDPage` reads `useJDParser()`. If both survive after Phase 54, the phase is not complete.

- [HIGH] **Converging the payload but not the state machine.**
  Phase 53 already converged the server contract. Phase 54 fails if one entry point still shows bespoke loading/error/retry behavior.

- [HIGH] **Treating `null` analysis as an error.**
  The server orchestrator returns `null` when the job is missing or has no job description. The client must distinguish `empty` from transport failure. Source:
  [job-analysis-orchestrator.service.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/analysis/job-analysis-orchestrator.service.ts)

- [HIGH] **Passing `''` as a fake query arg.**
  This can create avoidable cache entries and makes state semantics harder to reason about. Use `skipToken` for absent ids.

- [HIGH] **Using local tab state as the only analysis route selector.**
  `JobDetailPage` currently uses `currentTab` local state, so the analysis screen is not directly addressable as a route. That blocks clean convergence from other entry points.

- [HIGH] **Leaving `/jobs/:id/parse` as a real screen after adding `/jobs/:id/analysis`.**
  That would preserve two screens, two routes, and often two test matrices. Reduce the legacy path to redirect-only behavior if it must remain during migration.

- [MEDIUM] **Over-fetching while trying to unify behavior.**
  RTK Query distinguishes `isLoading` from `isFetching`; don’t blank out already-rendered analysis during a background refetch unless product explicitly wants that. Source: <https://redux-toolkit.js.org/rtk-query/usage/queries>

- [MEDIUM] **Hiding all route changes behind `useNavigate`.**
  React Router recommends normal links for standard user navigation and reserves `useNavigate` for programmatic cases. Prefer `Link`/`NavLink` for visible entry points where possible. Source: <https://reactrouter.com/start/declarative/navigating>

## Code Examples

### Shared Analysis Hook

```ts
import { skipToken } from '@reduxjs/toolkit/query';
import { useGetJobAnalysisQuery } from '@/features/jobs/jobsApi';

export function useSharedJobAnalysis(jobId?: string) {
  const query = useGetJobAnalysisQuery(jobId ?? skipToken);

  const isEmpty = !query.isLoading && !query.isError && query.data == null;

  return {
    analysis: query.data ?? null,
    state: query.isError
      ? 'error'
      : isEmpty
      ? 'empty'
      : query.isLoading
      ? 'loading'
      : query.isFetching
      ? 'refreshing'
      : 'success',
    error: query.error,
    retry: query.refetch,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
  } as const;
}
```

Why: one hook becomes the only owner of analysis query semantics, including retry and empty-state detection.

### Canonical Route Convergence

```tsx
import { Navigate, Outlet } from 'react-router-dom';

export const routes = [
  {
    path: '/jobs/:id',
    element: <JobDetailLayout />,
    children: [
      { index: true, element: <JobDescriptionPanel /> },
      { path: 'analysis', element: <JobAnalysisScreen /> },
      { path: 'parse', element: <Navigate to="../analysis" replace /> },
    ],
  },
];

function JobDetailLayout() {
  return (
    <JobShell>
      <Outlet />
    </JobShell>
  );
}
```

Why: every supported entry path resolves to one analysis route and one screen component.

### Presentation Screen with Consistent States

```tsx
import { Alert, Button, CircularProgress } from '@mui/material';
import { useParams } from 'react-router-dom';

export function JobAnalysisScreen() {
  const { id } = useParams<{ id: string }>();
  const { analysis, state, retry } = useSharedJobAnalysis(id);

  if (state === 'loading') {
    return <CircularProgress />;
  }

  if (state === 'empty') {
    return (
      <Alert severity="info">
        Add a job description to see the analysis.
      </Alert>
    );
  }

  if (state === 'error') {
    return (
      <Alert
        severity="error"
        action={<Button onClick={() => void retry()}>Retry</Button>}
      >
        Failed to load match analysis.
      </Alert>
    );
  }

  return <JobAnalysisView analysis={analysis} isRefreshing={state === 'refreshing'} />;
}
```

Why: loading, empty, error, retry, and refresh behavior become identical no matter how the user opened analysis.

## Sources

- React `useEffect` reference: <https://react.dev/reference/react/useEffect>
- Redux side effects recommendations: <https://redux.js.org/usage/side-effects-approaches>
- RTK Query overview: <https://redux-toolkit.js.org/rtk-query/overview>
- RTK Query `createApi`: <https://redux-toolkit.js.org/rtk-query/api/createApi>
- RTK Query cache behavior: <https://redux-toolkit.js.org/rtk-query/usage/cache-behavior>
- RTK Query queries and derived booleans: <https://redux-toolkit.js.org/rtk-query/usage/queries>
- RTK Query generated hooks (`skipToken`, lazy query): <https://redux-toolkit.js.org/rtk-query/api/created-api/hooks#skiptoken>
- React Router declarative routing and nested routes: <https://reactrouter.com/start/declarative/routing>
- React Router navigation guidance: <https://reactrouter.com/start/declarative/navigating>
- React Router `Outlet`: <https://reactrouter.com/api/components/Outlet>
- React Router `Routes`: <https://reactrouter.com/api/components/Routes>
- React Router `useSearchParams`: <https://reactrouter.com/api/hooks/useSearchParams>
