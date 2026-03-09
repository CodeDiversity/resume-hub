# Architecture Research: Applications UX Refresh

**Domain:** React Web Application — Kanban Board with Stats, Search, and Quick Actions
**Researched:** 2026-03-08
**Confidence:** HIGH

## Current Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                       │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────┐    ┌──────────────────────────┐   │
│  │  ApplicationsPage   │    │   ApplicationKanban      │   │
│  │  (Container/Page)   │───▶│   (DndContext + Cards)   │   │
│  └─────────┬───────────┘    └────────────┬───────────┘   │
│            │                              │                │
│            ▼                              ▼                │
│  ┌─────────────────────┐    ┌──────────────────────────┐   │
│  │  ApplicationList    │    │   ApplicationCard        │   │
│  │  (Table View)       │    │   (Sortable + Drag)      │   │
│  └─────────────────────┘    └──────────────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│                    State Management                         │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────┐    ┌──────────────────────────┐   │
│  │  applicationsSlice  │    │   applicationsApi       │   │
│  │  (Local UI State)   │    │   (RTK Query)            │   │
│  │  - filters          │    │   - getApplications     │   │
│  │  - selected         │    │   - updateStage         │   │
│  │  - isLoading        │    │   - create/update/delete│   │
│  └─────────────────────┘    └──────────────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│                    Service/API Layer                        │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────┐  │
│  │              Backend API (Express/Nest)              │  │
│  └─────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Component Responsibilities

| Component | Responsibility | Implementation Pattern |
|-----------|----------------|-----------------------|
| ApplicationsPage | Container, view switching, form handling, data fetching | React component with RTK Query hooks |
| ApplicationKanban | DndContext setup, column rendering, drag handling | dnd-kit with SortableContext per column |
| ApplicationCard | Individual card display, sortable wrapper | useSortable hook from dnd-kit |
| ApplicationList | Table view for applications | MUI Table component |
| ApplicationForm | Create/edit modal form | MUI Dialog with form fields |
| applicationsSlice | Local UI state (filters, selected, loading) | Redux Toolkit slice |
| applicationsApi | Server state, caching, mutations | RTK Query with optimistic updates |

## Recommended Project Structure

```
client/src/features/applications/
├── components/
│   ├── ApplicationKanban.tsx           # EXISTING - needs fix (add useDroppable to columns)
│   ├── ApplicationList.tsx            # EXISTING - needs search/filter integration
│   ├── ApplicationCard.tsx             # NEW - extracted from Kanban for reusability
│   ├── ApplicationForm.tsx             # EXISTING
│   ├── KanbanColumn.tsx               # NEW - stage column wrapper with useDroppable
│   ├── QuickStageButtons.tsx          # NEW - quick action buttons
│   ├── StatsBar.tsx                   # NEW - stats overview
│   ├── SearchFilterBar.tsx           # NEW - search and filter
│   └── EmptyState.tsx                 # NEW - empty state CTA
├── hooks/
│   ├── useApplicationStats.ts         # NEW - stats computation
│   ├── useApplicationFilters.ts      # NEW - filter logic
│   └── useQuickStageUpdate.ts         # NEW - stage mutation hook
└── types/
    └── index.ts                        # NEW - filter types, stats types
```

### Structure Rationale

- **components/**: All UI components — follows existing pattern
- **hooks/**: Business logic extraction — keeps components lean
- **types/**: TypeScript types for new features — better organization than services/

## Architectural Patterns for New Features

### Pattern 1: Stats Computation (useMemo)

**What:** Compute stats from existing application data without additional API calls
**When to use:** Stats derived directly from loaded applications array
**Trade-offs:** Re-computes on every render unless memoized

```typescript
// In ApplicationsPage or StatsBar component
const stats = useMemo(() => {
  const total = applications.length;
  const byStage = applications.reduce((acc, app) => {
    acc[app.stage] = (acc[app.stage] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const responseRate = total > 0
    ? ((byStage.INTERVIEW || 0) + (byStage.OFFER || 0) + (byStage.REJECTED || 0)) / total * 100
    : 0;
  return { total, byStage, responseRate };
}, [applications]);
```

### Pattern 2: Client-Side Filtering (useMemo + selectors)

**What:** Filter applications in memory using search query and stage filter
**When to use:** Dataset is small (< 1000 items), filtering doesn't require backend
**Trade-offs:** All data must be loaded; scales with data size

```typescript
// In ApplicationsPage
const [searchQuery, setSearchQuery] = useState('');
const [stageFilter, setStageFilter] = useState<string | null>(null);

const filteredApplications = useMemo(() => {
  return applications.filter(app => {
    const matchesSearch = !searchQuery ||
      app.job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.job.company.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStage = !stageFilter || app.stage === stageFilter;
    return matchesSearch && matchesStage;
  });
}, [applications, searchQuery, stageFilter]);
```

### Pattern 3: Quick Stage Actions (Optimistic Updates)

**What:** Update UI immediately while API call progresses
**When to use:** User-initiated state changes that should feel instant
**Trade-offs:** Requires rollback logic if API fails

```typescript
// NEW: useQuickStageUpdate hook
import { useUpdateStageMutation } from '@/features/applications/applicationsApi';

export function useQuickStageUpdate() {
  const [updateStage, { undo }] = useUpdateStageMutation();

  const moveToStage = useCallback(async (appId: string, newStage: Application['stage'], currentStage: Application['stage']) => {
    // Optimistic update would go through cache
    try {
      await updateStage({ id: appId, stage: newStage }).unwrap();
    } catch (error) {
      // Handle rollback
      console.error('Failed to update stage:', error);
    }
  }, [updateStage]);

  return { moveToStage };
}
```

### Pattern 4: dnd-kit Droppable Columns

**What:** Make Kanban columns droppable targets for drag-and-drop
**When to use:** Need to drag cards between columns (stage changes)
**Trade-offs:** Requires proper collision detection and droppable setup

```typescript
// Column component needs useDroppable
import { useDroppable } from '@dnd-kit/core';

function KanbanColumn({ stage, applications }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: stage,
    data: { stage },
  });

  return (
    <Box
      ref={setNodeRef}
      sx={{
        minWidth: 280,
        bgcolor: isOver ? 'action.hover' : '#f5f5f5',
        transition: 'background-color 0.2s',
      }}
    >
      {/* Column content */}
    </Box>
  );
}
```

## Data Flow for New Features

### Stats Data Flow

```
RTK Query Cache (applicationsApi)
         │
         ▼ (useGetApplicationsQuery returns applications[])
ApplicationsPage
         │
         ▼ (passes to StatsBar)
StatsBar ─── useMemo ─── Computed stats object
         │
         ▼ (displays)
MUI Cards/Chips with stage counts
```

### Search/Filter Data Flow

```
User Input (TextField / Select)
         │
         ▼
ApplicationsPage state (searchQuery, stageFilter)
         │
         ▼
useMemo([applications, searchQuery, stageFilter])
         │
         ▼
filteredApplications[]
         │
         ▼ (passed to Kanban/List)
Filtered view rendered
```

### Quick Actions Data Flow

```
User clicks stage button (QuickStageButtons)
         │
         ▼
handleQuickStage(appId, newStage)
         │
         ▼
updateStage mutation (RTK Query)
         │
         ├─▶ Optimistic: Cache updated immediately
         │
         └─▶ API call to /applications/:id (PATCH {stage})
              │
              ├─▶ Success: Cache invalidated
              │
              └─▶ Error: Show snackbar, optionally rollback
```

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| RTK Query | applicationsApi hook | Already exists, extend with filtered queries if needed |
| Redux Store | applicationsSlice | Add search/filter state or keep in component |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| ApplicationsPage ↔ StatsBar | Props (applications array) | Pass raw data, let StatsBar compute |
| ApplicationsPage ↔ SearchFilterBar | Callbacks + state | Parent holds state, children receive handlers |
| QuickStageButtons ↔ applicationsApi | Mutation hook | Direct API call, no parent involvement needed |

## Anti-Patterns to Avoid

### Anti-Pattern 1: Duplicate State

**What:** Store filtered results in Redux while also having original data
**Why:** Creates sync issues, redundant state, potential bugs
**Do this instead:** Compute filtered results in component with useMemo, keep single source of truth

### Anti-Pattern 2: Filtering on Server (Premature)

**What:** Adding backend filter endpoints before confirming client-side filtering is insufficient
**Why:** Complexity cost, more round trips, harder to debug
**Do this instead:** Start with client-side filtering; add server filtering only if performance degrades with scale

### Anti-Pattern 3: Stats in Redux

**What:** Storing computed stats in Redux slice
**Why:** Stats are derived from existing data; recomputing is cheap; storage adds sync burden
**Do this instead:** Compute stats with useMemo in component or custom hook

### Anti-Pattern 4: Blocking DnD with Optimistic Updates

**What:** Waiting for API response before allowing next drag operation
**Why:** Creates poor UX; user feels lag
**Do this instead:** dnd-kit updates immediately; API call happens in background

## Build Order Considerations

### Phase Dependencies

1. **Fix DnD (highest priority)**
   - Add `useDroppable` to KanbanColumn
   - Fix collision detection
   - Verify drag works between columns

2. **Add Search/Filter**
   - Create SearchFilterBar component
   - Add state to ApplicationsPage
   - Implement useMemo filtering
   - Pass filtered data to views

3. **Add Stats Bar**
   - Create useApplicationStats hook
   - Create StatsBar component
   - Add to ApplicationsPage above views

4. **Add Quick Actions**
   - Extract QuickStageButtons component
   - Add to ApplicationCard
   - Wire up mutation

### Suggested Implementation Order

1. ApplicationKanban.tsx fix (droppable columns)
2. SearchFilterBar.tsx + integration
3. useApplicationFilters.ts hook
4. StatsBar.tsx + useApplicationStats.ts
5. QuickStageButtons.tsx + integration
6. EmptyState.tsx component

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-100 applications | Client-side filtering is sufficient |
| 100-1000 applications | Consider debouncing search; add virtual scrolling for list |
| 1000+ applications | Add server-side filtering via API query params |

### Scaling Priorities

1. **First bottleneck:** Large Kanban columns causing render lag
   - Fix: Use React.memo on ApplicationCard
2. **Second bottleneck:** Search input causes re-filters on every keystroke
   - Fix: Add debounce (300ms) to search input

---

## Sources

- dnd-kit documentation: https://docs.dndkit.com
- RTK Query caching: https://redux-toolkit.js.org/rtk-query/overview
- MUI Table/Kanban patterns: https://mui.com/material-ui/

---

*Architecture research for: Applications UX Refresh*
*Researched: 2026-03-08*
