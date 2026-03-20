# Phase 61: Core Application Management - Research

**Researched:** 2026-03-08
**Domain:** React Kanban board with drag-and-drop, CRUD operations
**Confidence:** HIGH

## Summary

Phase 61 implements core application management with Kanban board, list view, and full CRUD operations for job applications. The codebase already contains working components using @dnd-kit v6 for drag-and-drop, MUI v7 for UI, and a NestJS backend with Prisma.

The existing ApplicationKanban component uses the recommended @dnd-kit architecture with DndContext, SortableContext per column, and DragOverlay. The primary challenge is fixing the drag-drop foundation (noted as "broken" in STATE.md) - specifically ensuring proper drop target detection when moving cards between columns.

**Primary recommendation:** Fix the drag-drop drop zone detection using `closestCorners` collision detection with proper droppable container IDs. Use optimistic UI updates for smoother UX.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| APP-01 | User can view applications in Kanban board with 5 stages | `ApplicationKanban.tsx` already implements this |
| APP-02 | User can drag applications between Kanban stages to update status | Requires fix: drop zone detection in `handleDragEnd` |
| APP-03 | User can view applications in list format | `ApplicationList.tsx` already implements this |
| APP-04 | User can add new applications via form | `ApplicationForm.tsx` already implements this |
| APP-05 | User can edit existing applications | `ApplicationForm.tsx` supports editing via `application` prop |
| APP-06 | User can delete applications | Implemented in both Kanban and List views |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | 19.2.0 | UI framework | Project baseline |
| @dnd-kit/core | 6.3.1 | Drag-and-drop primitives | Recommended for React Kanban |
| @dnd-kit/sortable | 10.0.0 | Sortable list items | Standard for column-based sorting |
| @dnd-kit/utilities | 3.2.2 | CSS transform helpers | Required for visual drag feedback |
| @mui/material | 7.3.8 | UI components | Project baseline |
| Redux Toolkit | 2.11.2 | State management | Project baseline |
| Vitest | 4.0.18 | Testing framework | Project baseline |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @testing-library/react | 16.3.2 | Component testing | Unit tests for components |
| @testing-library/user-event | 14.6.1 | User interaction simulation | Integration tests |

**Installation:**
```bash
# Already installed in client/
npm install @dnd-kit/core@^6.3.1 @dnd-kit/sortable@^10.0.0 @dnd-kit/utilities@^3.2.2
```

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/applications/
├── applicationsApi.ts          # RTK Query API (if using) or service calls
├── applicationsSlice.ts         # Redux slice for local state (if needed)
├── components/
│   ├── ApplicationKanban.tsx    # Kanban board view
│   ├── ApplicationList.tsx      # List/table view
│   ├── ApplicationForm.tsx      # Create/edit dialog
│   └── __tests__/
│       ├── ApplicationKanban.test.tsx
│       ├── ApplicationList.test.tsx
│       └── ApplicationForm.test.tsx
└── hooks/
    └── useApplications.ts      # Canonical data hook (optional)
```

### Pattern 1: Kanban with @dnd-kit

**What:** Drag-and-drop Kanban board with columns as droppable containers

**When to use:** Any multi-column task management UI

**Key implementation details:**
```typescript
// Source: client/src/features/applications/components/ApplicationKanban.tsx (modified)
// Key sensors configuration
const sensors = useSensors(
  useSensor(PointerSensor, {
    activationConstraint: { distance: 8 }, // Prevents accidental drags
  }),
  useSensor(KeyboardSensor, {
    coordinateGetter: sortableKeyboardCoordinates,
  }),
);

// Drop zone detection - the stage columns need to be droppable
// Current issue: over.id may not resolve to stage name correctly
const handleDragEnd = (event: DragEndEvent) => {
  const { active, over } = event;
  if (!over) return;

  const applicationId = active.id as string;
  const newStage = over.id as Application["stage"];

  if (STAGES.includes(newStage)) {
    onUpdateStage(applicationId, newStage);
  }
};
```

**Critical fix needed:** The current implementation assumes `over.id` equals the stage name, but this only works if the droppable container has the stage as its ID. Must wrap each column in a `Droppable` or use a different collision detection strategy.

### Pattern 2: Optimistic UI Updates

**What:** Update UI immediately while API request processes in background

**When to use:** Drag-and-drop operations where latency is noticeable

**Example:**
```typescript
const handleDragEnd = async (event: DragEndEvent) => {
  const { active, over } = event;
  if (!over || !STAGES.includes(over.id as string)) return;

  const newStage = over.id as Application["stage"];

  // Optimistic update - update local state immediately
  dispatch(updateApplicationStage({ id: active.id, stage: newStage }));

  // Then sync with server
  try {
    await updateApplication(active.id, { stage: newStage });
  } catch {
    // Rollback on error
    dispatch(rollbackApplicationStage());
  }
};
```

### Pattern 3: View Toggle (Kanban/List)

**What:** Switch between Kanban and List views with preserved state

**When to use:** Same data, multiple visualization options

**Implementation approach:**
- Keep single source of truth (applications array)
- Render different component based on view mode state
- Both components accept same props interface for easy switching

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Drag-and-drop | Custom implementation | @dnd-kit | Handles accessibility, touch, keyboard, animations |
| Stage colors | Hard-coded color strings | MUI Chip `color` prop | Consistent with design system |
| Date formatting | Custom date utils | `Intl.DateTimeFormat` or `toLocaleDateString()` | Built-in, locale-aware |
| Form validation | Custom validation logic | React controlled inputs with error state | Already implemented in ApplicationForm |

**Key insight:** @dnd-kit is the industry standard for React drag-and-drop. Building custom drag-and-drop is error-prone and misses accessibility requirements.

## Common Pitfalls

### Pitfall 1: Drop Zone Detection Failure

**What goes wrong:** Dragging a card to another column doesn't trigger the stage update

**Why it happens:** The `over` object in `DragEndEvent` doesn't resolve to the column's stage ID. The current code assumes `over.id` equals a stage name, but collision detection returns the closest item, not the container.

**How to avoid:** Use `useDroppable` for each column and configure collision detection properly:
```typescript
import { useDroppable } from '@dnd-kit/core';

// In each column:
const { setNodeRef } = useDroppable({ id: stage });
<Box ref={setNodeRef}>...</Box>
```

**Warning signs:**
- Dragging works visually but no `onUpdateStage` call fires
- Console shows no errors but functionality doesn't work
- Works in one column but not across columns

### Pitfall 2: Card Click Conflicts with Drag

**What goes wrong:** Clicking a card to edit also initiates a drag

**Why it happens:** Both click handler and drag listeners on same element

**How to avoid:**
- Use `event.stopPropagation()` in click handler
- Set proper activation constraint on PointerSensor (already done with `distance: 8`)
- Use a dedicated edit button instead of card click

**Warning signs:**
- Edit dialog opens when trying to drag
- Drag starts unexpectedly on button clicks

### Pitfall 3: Missing Error Handling in CRUD

**What goes wrong:** Failed API calls silently fail with no user feedback

**Why it happens:** Missing error handling in onSubmit handlers

**How to avoid:** Add try/catch with user notification:
```typescript
const handleSubmit = async (data) => {
  try {
    await createApplication(data);
    onSuccess();
  } catch (error) {
    setSubmitError('Failed to create application. Please try again.');
  }
};
```

### Pitfall 4: Test Coverage Gaps for Drag-and-Drop

**What goes wrong:** Dnd-kit components are difficult to test

**Why it happens:** Drag events require complex simulation

**How to avoid:**
- Test component renders correctly with props
- Use `@testing-library/user-event` for basic interactions
- Consider integration tests for critical drag flows
- Current test file exists at `ApplicationKanban.test.tsx`

## Code Examples

### Application Type Definition
```typescript
// Source: client/src/services/applications.ts
export interface Application {
  id: string;
  jobId: string;
  job: {
    id: string;
    company: string;
    title: string;
  };
  resumeId?: string;
  stage: 'APPLIED' | 'INTERVIEW' | 'OFFER' | 'REJECTED' | 'GHOSTED';
  notes?: string;
  appliedDate: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}
```

### Stage Configuration
```typescript
// Source: client/src/features/applications/components/ApplicationKanban.tsx
const STAGES = [
  "APPLIED",
  "INTERVIEW",
  "OFFER",
  "REJECTED",
  "GHOSTED",
] as const;

const getStageColor = (stage: string): ChipProps["color"] => {
  switch (stage) {
    case "APPLIED": return "info";
    case "INTERVIEW": return "warning";
    case "OFFER": return "success";
    case "REJECTED": return "error";
    case "GHOSTED": return "default";
    default: return "default";
  }
};
```

### API Service Functions
```typescript
// Source: client/src/services/applications.ts
export const getApplications = async (stage?: string): Promise<Application[]> => { ... };
export const createApplication = async (data: CreateApplicationDto): Promise<Application> => { ... };
export const updateApplication = async (id: string, data: UpdateApplicationDto): Promise<Application> => { ... };
export const deleteApplication = async (id: string): Promise<void> => { ... };
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| react-beautiful-dnd | @dnd-kit |  | Better accessibility, smaller2023+ bundle, more flexible |
| Class components | Functional + hooks | 2019+ | Standard React pattern |
| Enzyme | Testing Library | 2020+ | Better testing practices |

**Deprecated/outdated:**
- `react-beautiful-dnd`: No longer maintained, use @dnd-kit instead
- `react-dnd`: More complex API, @dnd-kit is preferred for Kanban

## Open Questions

1. **Is the API already fully implemented?**
   - What's known: Server has applications controller with CRUD endpoints
   - What's unclear: Does the client properly integrate with all endpoints?
   - Recommendation: Verify each API function works end-to-end

2. **What's the exact nature of "broken drag-drop"?**
   - What's known: STATE.md mentions "broken drag-drop" exists
   - What's unclear: Is it drop detection, visual feedback, or API sync?
   - Recommendation: Test the existing component to identify exact failure point

3. **Should we use RTK Query or React Query?**
   - What's known: Project uses both in different places (RTK in jobsApi, fetch in applications.ts)
   - What's unclear: Which is preferred for this feature?
   - Recommendation: Align with existing applications service (fetch-based) for consistency

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.0.18 |
| Config file | `client/vitest.config.ts` |
| Quick run command | `cd client && npm run test:run` |
| Full suite command | `cd client && npm run test:run -- --coverage` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|--------------|
| APP-01 | Kanban renders 5 columns | unit | `npm run test:run src/features/applications/components/ApplicationKanban.test.tsx` | YES |
| APP-02 | Drag updates stage | unit/integration | `npm run test:run src/features/applications/components/ApplicationKanban.test.tsx` | PARTIAL (tests render, not drag) |
| APP-03 | List renders applications | unit | `npm run test:run src/features/applications/components/ApplicationList.test.tsx` | NO (needs creation) |
| APP-04 | Form creates application | unit | `npm run test:run src/features/applications/components/ApplicationForm.test.tsx` | NO (needs creation) |
| APP-05 | Form edits application | unit | `npm run test:run src/features/applications/components/ApplicationForm.test.tsx` | NO (needs creation) |
| APP-06 | Delete removes application | unit | Covered by API tests + component tests | NO (needs creation) |

### Sampling Rate
- **Per task commit:** `npm run test:run` (runs all tests)
- **Per wave merge:** Full suite with coverage
- **Phase gate:** All tests green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `src/features/applications/components/__tests__/ApplicationList.test.tsx` - covers APP-03
- [ ] `src/features/applications/components/__tests__/ApplicationForm.test.tsx` - covers APP-04, APP-05
- [ ] Integration test for drag-drop stage update - covers APP-02 (partially)
- [ ] Confirm delete functionality works end-to-end

## Sources

### Primary (HIGH confidence)
- Client codebase: `client/src/features/applications/components/` - Full implementation exists
- Services: `client/src/services/applications.ts` - API integration layer
- Tests: `client/src/features/applications/components/__tests__/ApplicationKanban.test.tsx`

### Secondary (MEDIUM confidence)
- @dnd-kit documentation (general knowledge) - Library is stable and well-documented
- MUI v7 component library - Industry standard for React

### Tertiary (LOW confidence)
- Best practices for Kanban - Need web verification for edge cases

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Project already uses all identified libraries
- Architecture: HIGH - Existing code follows recommended patterns
- Pitfalls: MEDIUM - Based on code review, some issues suspected but not confirmed

**Research date:** 2026-03-08
**Valid until:** 2026-04-08 (30 days for stable stack)
