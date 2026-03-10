# Architecture Research: Dashboard Improvements & Resume Management

**Domain:** Resume Hub SaaS - Dashboard Enhancement and Resume CRUD
**Researched:** 2026-03-10
**Confidence:** HIGH

## Existing Architecture Overview

The Resume Hub uses a monorepo structure:
- **Client:** React + TypeScript + Redux Toolkit (RTK Query)
- **Server:** NestJS + Prisma + PostgreSQL
- **Shared:** TypeScript types

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Frontend (React)                            │
├─────────────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐ │
│  │   Dashboard.tsx  │  │   StatsPage.tsx │  │  BuildResumePage │ │
│  └────────┬─────────┘  └────────┬─────────┘  └────────┬─────────┘ │
│           │                     │                      │            │
│  ┌────────▼─────────────────────▼──────────────────────▼─────────┐ │
│  │              Redux Store (RTK Query)                          │ │
│  ├──────────────┬──────────────┬───────────────┬────────────────┤ │
│  │ resumesApi   │applicationsApi│ interviewsApi │    ...         │ │
│  └──────────────┴──────────────┴───────────────┴────────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────▼─────────────────────────────────────┐
│                    Backend (NestJS)                                │
├─────────────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐ │
│  │ ResumesController│  │ApplicationsCtrl │  │InterviewsCtrl   │ │
│  │ (existing CRUD)  │  │   (existing)     │  │   (existing)    │ │
│  └────────┬─────────┘  └────────┬─────────┘  └────────┬─────────┘ │
│           │                      │                      │            │
├───────────┼──────────────────────┼──────────────────────┼───────────┤
│           │              Prisma   │                      │            │
│  ┌────────▼─────────┐  ┌────────▼─────────┐  ┌────────▼─────────┐ │
│  │     Resume       │  │   Application     │  │    Interview     │ │
│  │   (existing)    │  │   (existing)      │  │    (existing)    │ │
│  └──────────────────┘  └────────────────────┘  └───────────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Current State Analysis

### Existing Pages

| Page | Route | Purpose | Key Hooks |
|------|-------|---------|-----------|
| Dashboard | `/dashboard` | List resumes, toggle visibility | useGetResumesQuery, useTogglePublicVisibilityMutation |
| Stats | `/stats` | Show application/interview stats | useGetApplicationsQuery, useGetInterviewsQuery |
| Build Resume | `/resumes/build` | Create/edit resume | useCreateResumeMutation, useGetResumeQuery |

### Existing API Hooks

From `client/src/features/resumes/resumesApi.ts`:
- `useGetResumesQuery()` - List all user resumes
- `useGetResumeQuery(id)` - Get single resume
- `useCreateResumeMutation()` - Create resume
- `useUpdateResumeMutation()` - Update resume
- `useTogglePublicVisibilityMutation()` - Toggle public/private
- `useDeleteResumeMutation()` - Delete resume (already exists!)

From `client/src/features/applications/applicationsApi.ts`:
- `useGetApplicationsQuery(stage?)` - List applications with optional filter

From `client/src/features/interviews/interviewsApi.ts`:
- `useGetInterviewsQuery()` - List all interviews
- `useGetInterviewsByApplicationQuery(applicationId)` - List by app

---

## Recommended Architecture for New Features

### 1. Dashboard Metrics Enhancement

**Design Decision:** Client-side aggregation over server-side endpoints

**Rationale:**
- Existing queries already fetch all needed data (applications, interviews)
- Metrics are simple counts/percentages - no complex aggregation
- Avoids creating new backend endpoints for MVP
- RTK Query caching handles re-renders efficiently

**Component Structure:**
```
client/src/features/dashboard/
├── components/
│   ├── MetricsSummary.tsx      # Summary cards (apps, interviews, rate)
│   ├── ApplicationMetrics.tsx  # Application breakdown by stage
│   └── InterviewMetrics.tsx     # Interview outcomes breakdown
└── hooks/
    └── useDashboardMetrics.ts  # Compute metrics from API data
```

**Data Flow:**
```
Dashboard Page Mounts
    ↓
useGetApplicationsQuery() (cached)
useGetInterviewsQuery() (cached)
    ↓
useDashboardMetrics() computes:
  - totalApplications
  - applicationsThisMonth
  - totalInterviews
  - interviewsThisMonth
  - offerRate (interviews with outcome=PASSED / total with outcome)
    ↓
MetricsSummary renders
```

### 2. Resume Management (Edit/Delete on Dashboard)

**Design Decision:** Extend existing Dashboard with inline actions

**Rationale:**
- Delete endpoint already exists (`DELETE /resumes/:id`)
- Update endpoint exists (`PUT /resumes/:id`)
- Resume builder already handles editing via query param (`?id=xxx`)
- Keep UX consistent - no need for separate page

**Component Structure:**
```
Existing files to modify:
- Dashboard.tsx - Add edit/delete buttons to resume list
- Create new: DeleteConfirmDialog.tsx (reusable)
```

**Actions:**
| Action | API Call | Behavior |
|--------|----------|----------|
| Delete | DELETE /resumes/:id | Confirm dialog → invalidate cache → refresh list |
| Edit | Navigate | /resumes/build?id=${resume.id} (existing) |

---

## Integration Points

### Point 1: Dashboard.tsx Enhancement

**Current:** Shows resume list with public toggle
**Add:** Metrics summary cards above resume list

```typescript
// Dashboard.tsx additions
import { useGetApplicationsQuery } from '@/features/applications/applicationsApi';
import { useGetInterviewsQuery } from '@/features/interviews/interviewsApi';
import { MetricsSummary } from '@/features/dashboard/components/MetricsSummary';

// In component:
const { data: applications = [] } = useGetApplicationsQuery();
const { data: interviews = [] } = useGetInterviewsQuery();

// Pass to MetricsSummary
<MetricsSummary applications={applications} interviews={interviews} />
```

### Point 2: Resume List Enhancement

**Current:** ListItem with Switch for visibility
**Add:** IconButtons for edit/delete

```typescript
// Existing resume list map - add actions
<ListItem
  secondaryAction={
    <Stack direction="row" spacing={1}>
      <IconButton onClick={() => navigate(`/resumes/build?id=${resume.id}`)}>
        <EditIcon />
      </IconButton>
      <IconButton onClick={() => handleDeleteClick(resume.id)}>
        <DeleteIcon />
      </IconButton>
      {/* existing switch */}
    </Stack>
  }
>
```

### Point 3: Store Integration

**No changes needed.** All required hooks already in store:

From `client/src/app/store.ts`:
```typescript
reducer: {
  // ... existing
  [resumesApi.reducerPath]: resumesApi.reducer,
  [applicationsApi.reducerPath]: applicationsApi.reducer,
  [interviewsApi.reducerPath]: interviewsApi.reducer,
}
// Middleware includes all three APIs
```

---

## Component Boundaries

### New Components

| Component | Responsibility | Location |
|-----------|----------------|----------|
| `MetricsSummary` | Display top-level metrics cards | `features/dashboard/components/` |
| `ApplicationMetrics` | Stage breakdown (bar/pie) | `features/dashboard/components/` |
| `InterviewMetrics` | Outcome breakdown | `features/dashboard/components/` |
| `DeleteConfirmDialog` | Reusable confirmation modal | `features/dashboard/components/` |
| `useDashboardMetrics` | Hook for computing metrics | `features/dashboard/hooks/` |

### Modified Components

| Component | Changes |
|-----------|---------|
| `Dashboard.tsx` | Import metrics hooks, add to UI, add delete/edit buttons |
| `NavigationModel.ts` | No changes (dashboard already in nav) |

### Unchanged (Reuse Existing)

| Component | Reason |
|-----------|--------|
| `resumesApi` | Already has all needed endpoints |
| `applicationsApi` | Already fetches all app data |
| `interviewsApi` | Already fetches all interview data |
| `StatsPage` | Already has stats components (ApplicationStats, InterviewStats) - consider extracting those for reuse |

---

## Data Flow

### Metrics Computation Flow

```
1. User visits /dashboard
2. Dashboard.tsx mounts
3. RTK Query checks cache:
   - If stale → fetch from API
   - If fresh → use cached data
4. useDashboardMetrics hook computes:
   - totalApplications: applications.length
   - byStage: applications.reduce((acc, app) => { acc[app.stage]++ })
   - totalInterviews: interviews.length
   - completedInterviews: interviews.filter(i => i.outcome !== 'PENDING').length
   - passedInterviews: interviews.filter(i => i.outcome === 'PASSED').length
   - offerRate: completed > 0 ? passed/completed : 0
5. MetricsSummary renders cards
6. User sees real-time metrics (cached + fresh)
```

### Resume Delete Flow

```
1. User clicks delete icon
2. DeleteConfirmDialog opens with resume name
3. User confirms deletion
4. useDeleteResumeMutation called with resume.id
5. RTK Query:
   - Optimistic: removes from cache immediately
   - API: DELETE /resumes/:id
6. On success: invalidates 'Resume' tag
7. useGetResumesQuery refetches → list updates
```

---

## Architectural Patterns

### Pattern 1: Client-Side Aggregation

**What:** Compute metrics from cached API responses instead of new endpoints.

**When:** Simple counts/percentages that can be derived from existing data.

**Example:**
```typescript
// Bad - create new endpoint
GET /dashboard/metrics

// Good - aggregate client-side
const { data: applications } = useGetApplicationsQuery();
const metrics = useMemo(() => ({
  total: applications?.length || 0,
  byStage: groupBy(applications, 'stage')
}), [applications]);
```

### Pattern 2: Optimistic Updates with Cache Invalidation

**What:** Use RTK Query's built-in invalidation for UI responsiveness.

**When:** mutations that should update UI immediately.

**Example:**
```typescript
deleteResume: builder.mutation({
  query: (id) => ({ url: `/resumes/${id}`, method: 'DELETE' }),
  invalidatesTags: ['Resume'],  // Refetches all resume queries
}),
```

### Pattern 3: Inline Actions

**What:** Add edit/delete actions directly in list items.

**When:** Simple CRUD that doesn't need a separate page.

---

## Suggested Build Order

### Phase 1: Metrics Components
1. Create `useDashboardMetrics` hook
2. Create `MetricsSummary` component
3. Add to Dashboard.tsx above resume list
4. Style to match theme

### Phase 2: Resume Management UI
1. Create `DeleteConfirmDialog` component
2. Add delete button to resume list items
3. Wire up `useDeleteResumeMutation()`
4. Edit button navigates to `/resumes/build?id=${id}`

### Phase 3: Polish
1. Add loading states (spinners during mutation)
2. Error handling (snackbar on failure)
3. Empty states
4. Unit tests

---

## Anti-Patterns

### Anti-Pattern 1: Creating New API Endpoints for Dashboard

**What:** Create `GET /dashboard/metrics` that returns pre-computed stats.

**Why it's wrong:**
- Duplicates data already available via existing endpoints
- Requires new backend development
- Harder to test (needs server)

**Do this instead:** Client-side aggregation (recommended).

### Anti-Pattern 2: Storing Metrics in Redux State

**What:** Create a `dashboardSlice` to store computed metrics.

**Why it's wrong:**
- Metrics are derived from API data, not independent state
- Creates sync/validation burden
- RTK Query handles caching automatically

**Do this instead:** Compute metrics with useMemo in component or custom hook.

### Anti-Pattern 3: Creating Separate Page for Resume List

**What:** Make a dedicated "My Resumes" page instead of enhancing Dashboard.

**Why it's wrong:**
- Dashboard already shows resumes
- Creates navigation confusion
- More components to maintain

**Do this instead:** Extend existing Dashboard (recommended).

### Anti-Pattern 4: Hardcoding API Base URL

**What:** Hardcode `http://localhost:3001` in new components.

**Why it's wrong:** Breaks in production, inconsistent with rest of app.

**Do this instead:** Use existing `baseQuery` from `@/services/rtk`.

---

## Scaling Considerations

| Scale | Impact |
|-------|--------|
| 100 users | Client-side aggregation fine |
| 10K users | Add pagination to resume list if >50 resumes |
| 100K users | Consider server-side aggregation endpoint |

### First Bottleneck: Large Resume Lists

**Problem:** User has 100+ resumes → list becomes slow.

**Solution:** Add pagination to `getResumes` query or virtualize list.

---

## Existing Code References

- Store setup: `client/src/app/store.ts`
- RTK Query base: `client/src/services/rtk.ts`
- Resumes API: `client/src/features/resumes/resumesApi.ts`
- Applications API: `client/src/features/applications/applicationsApi.ts`
- Interviews API: `client/src/features/interviews/interviewsApi.ts`
- Dashboard page: `client/src/pages/Dashboard.tsx`
- Stats page: `client/src/pages/StatsPage.tsx` (reuses same components)
- Server resumes: `server/src/resumes/resumes.controller.ts`

---

## Sources

- Existing codebase analysis (HIGH confidence)
- RTK Query documentation: caching patterns
- Resume Hub v3.4 interview tracking architecture

---

*Architecture research for: Dashboard Improvements & Resume Management v3.5*
*Researched: 2026-03-10*
