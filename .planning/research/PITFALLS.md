# Domain Pitfalls: v3.3 Applications UX Refresh

**Domain:** React/MUI Kanban Board with dnd-kit
**Researched:** 2026-03-08
**Confidence:** HIGH

## Executive Summary

The current ApplicationKanban has a fundamental issue: stage columns are not droppable containers, only cards are sortable within their columns. This prevents cross-column drag-and-drop. Common pitfalls include missing droppable containers, improper state management, performance issues with large lists, and accessibility gaps.

## Critical Pitfalls

### Pitfall 1: Missing Droppable Containers for Kanban Columns

**What goes wrong:** Cards cannot be dragged between stages because columns lack `useDroppable` hooks.

**Why it happens:** The current implementation only wraps cards in `SortableContext`, but the column containers themselves aren't configured as droppable targets. When dragging over a column, `over.id` doesn't resolve to a stage ID because there's no droppable to detect.

**Consequences:**
- Drag-and-drop appears broken - cards snap back to original position
- User experience is broken for the core Kanban interaction
- `closestCorners` collision detection fails without droppable containers

**Prevention:** Add `useDroppable` to each stage column:

```tsx
import { useDroppable } from '@dnd-kit/core';

// In the column mapping
const { setNodeRef: setStageDroppableRef } = useDroppable({
  id: stage,
});

// Apply to the column Box
<Box ref={setStageDroppableRef} ... >
```

**Detection:** Drag a card and check console for missing droppable warnings. Verify `over.id` in `handleDragEnd` - if it's undefined or wrong, columns aren't droppable.

---

### Pitfall 2: Optimistic UI Without Rollback

**What goes wrong:** UI updates immediately on drag end, but API call fails. User sees incorrect state.

**Why it happens:** Calling `onUpdateStage` before confirming server success, with no error handling to revert.

**Prevention:**

```tsx
const handleDragEnd = async (event: DragEndEvent) => {
  const { active, over } = event;
  if (!over) return;

  const applicationId = active.id as string;
  const newStage = over.id as Application["stage"];

  // Optimistic update - rollback on failure
  try {
    await onUpdateStage(applicationId, newStage);
  } catch (error) {
    // Revert state or show error
    dispatch(showSnackbar({ message: 'Failed to update stage', severity: 'error' }));
  }
};
```

---

### Pitfall 3: Click vs Drag Conflict on Cards

**What goes wrong:** Clicking a card to edit triggers drag behavior, or drag doesn't work because click handler fires first.

**Why it happens:** The card has both `onClick={onEdit}` and drag listeners (`...listeners`). dnd-kit's pointer sensor may not distinguish fast clicks from drags.

**Prevention:** Use `activationConstraint` on PointerSensor (already done with `distance: 8`), AND stop propagation on drag:

```tsx
// In ApplicationCard
<Card
  {...attributes}
  {...listeners}
  onClick={(e) => {
    // Only trigger edit if not dragging
    if (!isDragging) onEdit();
  }}
  // Prevent click from bubbling during drag
  onMouseDown={(e) => e.stopPropagation()}
>
```

---

### Pitfall 4: Stale Data in DragOverlay

**What goes wrong:** Dragged card shows outdated information after other changes.

**Why it happens:** `activeApplication` is derived from `applications` array using `activeId`, but if `applications` updates during drag (e.g., from RTK Query), the overlay re-renders with stale closure.

**Prevention:** Use a ref to capture the application at drag start:

```tsx
const [activeApplication, setActiveApplication] = useState<Application | null>(null);

const handleDragStart = (event: DragStartEvent) => {
  const app = applications.find(a => a.id === event.active.id);
  setActiveApplication(app || null);
  setActiveId(event.active.id as string);
};

const handleDragEnd = () => {
  setActiveApplication(null);
  setActiveId(null);
};
```

---

### Pitfall 5: Performance Issues with Large Application Lists

**What goes wrong:** Kanban becomes sluggish with 50+ applications across columns.

**Why it happens:**
- Re-rendering all columns on any application change
- No virtualization for long lists
- Filtering happens on every render

**Prevention:**
1. Memoize column data:

```tsx
const applicationsByStage = useMemo(() => {
  return STAGES.reduce((acc, stage) => {
    acc[stage] = applications.filter(app => app.stage === stage);
    return acc;
  }, {} as Record<string, Application[]>);
}, [applications]);
```

2. Consider virtualization for columns with 20+ items (use `react-window` with dnd-kit)

3. Debounce search/filter input:

```tsx
const [filter, setFilter] = useState('');
const debouncedFilter = useDebounce(filter, 300);

const filteredApplications = useMemo(() => {
  return applications.filter(app =>
    app.job.title.toLowerCase().includes(debouncedFilter.toLowerCase())
  );
}, [applications, debouncedFilter]);
```

---

## Moderate Pitfalls

### Pitfall 6: Missing Accessibility (a11y)

**What goes wrong:** Keyboard-only users cannot move cards between stages.

**Why it happens:** Missing keyboard navigation support and ARIA labels.

**Prevention:**
1. Add keyboard sensor (already present)
2. Add ARIA labels to cards and columns:

```tsx
<Card
  aria-label={`${application.job.title} at ${application.job.company}, status ${application.stage}`}
  tabIndex={0}
  {...attributes}
  {...listeners}
>
```

3. Add keyboard instructions in a visually hidden element:

```tsx
<Typography sx={{ srOnly: true }}>
  Press space to pick up, arrow keys to move, space to drop
</Typography>
```

---

### Pitfall 7: Stats Dashboard Calculation Errors

**What goes wrong:** Stats (response rate, interview rate) show incorrect percentages.

**Why it happens:**
- Not handling empty states (divide by zero)
- Counting wrong fields (e.g., counting all applications vs. only completed ones)
- Not excluding current stage properly

**Prevention:**

```tsx
const stats = useMemo(() => {
  const total = applications.length;
  const responded = applications.filter(a =>
    a.stage !== 'APPLIED' && a.stage !== 'GHOSTED'
  ).length;
  const interviewing = applications.filter(a => a.stage === 'INTERVIEW').length;
  const offers = applications.filter(a => a.stage === 'OFFER').length;

  return {
    total,
    responseRate: total > 0 ? Math.round((responded / total) * 100) : 0,
    interviewRate: responded > 0 ? Math.round((interviewing / responded) * 100) : 0,
    offerRate: interviewing > 0 ? Math.round((offers / interviewing) * 100) : 0,
  };
}, [applications]);
```

---

### Pitfall 8: Search/Filter Resetting View State

**What goes wrong:** Applying filter resets collapsed sections, view preferences, or scroll position.

**Why it happens:** Re-rendering entire component tree without preserving local state.

**Prevention:**
1. Lift filter state to parent, or use URL query params
2. Memoize components that don't need to re-render:

```tsx
const ApplicationCard = React.memo(function ApplicationCard({ ... }) {
  // ...
});
```

3. Preserve scroll position with `maintainVisibleContentPosition` if using virtualization

---

### Pitfall 9: Inconsistent Stage Colors in Cards vs Headers

**What goes wrong:** Stage chip color doesn't match column header color.

**Why it happens:** Color logic defined in multiple places without shared constants.

**Prevention:** Create a single source of truth:

```tsx
// constants/stages.ts
export const STAGE_CONFIG: Record<Application['stage'], { label: string; color: ChipProps['color'] }> = {
  APPLIED: { label: 'Applied', color: 'info' },
  INTERVIEW: { label: 'Interview', color: 'warning' },
  OFFER: { label: 'Offer', color: 'success' },
  REJECTED: { label: 'Rejected', color: 'error' },
  GHOSTED: { label: 'Ghosted', color: 'default' },
};
```

---

## Minor Pitfalls

### Pitfall 10: No Empty State for Filter Results

**What goes wrong:** Filtering yields zero results but no message shown.

**Prevention:** Add empty state in each column:

```tsx
{getApplicationsByStage(stage).length === 0 && (
  <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
    {filter ? 'No matching applications' : 'No applications'}
  </Typography>
)}
```

---

### Pitfall 11: DragOverlay z-index Issues

**What goes wrong:** Dragged card appears behind other elements.

**Prevention:** Ensure DragOverlay has high z-index:

```tsx
<DragOverlay>
  {activeApplication && (
    <Card sx={{ width: 260, boxShadow: 6, zIndex: 9999 }}>
```

---

### Pitfall 12: Forgetting to Reset State on Unmount

**What goes wrong:** Memory leaks or state corruption if component unmounts during drag.

**Prevention:** Use `useEffect` cleanup:

```tsx
useEffect(() => {
  return () => {
    setActiveId(null);
    // Reset any other drag-related state
  };
}, []);
```

---

## Phase-Specific Warnings

| Phase Topic | Likely Pitfall | Mitigation |
|-------------|---------------|------------|
| Fix drag-and-drop | Columns not droppable | Add `useDroppable` to each stage column |
| Stats dashboard | Divide by zero | Handle zero counts in calculations |
| Search/filter | Performance degradation | Memoize and debounce |
| Quick actions | Click/drag conflict | Use activation constraint + stop propagation |
| Empty states | Missing feedback | Add per-column empty state messages |

---

## Integration Pitfalls

### API Integration
- RTK Query cache may return stale data during rapid stage changes
- Implement `invalidatesTags` on update mutations to refresh list

### State Management
- If using Redux, ensure `updateStage` action handles optimistic updates properly
- Consider local state vs. server state for drag position

### Testing
- Drag-and-drop is notoriously hard to test - use testing-library with user-events
- Mock dnd-kit sensors for deterministic tests

---

## Sources

- dnd-kit documentation: https://docs.dndkit.com
- dnd-kit GitHub Issues: Common problems with multi-column Kanban
- MUI Data Grid performance patterns
- React performance optimization best practices

**Confidence Assessment:**
| Area | Level | Reason |
|------|-------|--------|
| dnd-kit pitfalls | HIGH | Code analysis confirms missing droppable, common pattern issue |
| Stats dashboard | MEDIUM | Standard calculation patterns, edge cases identified |
| Search/filter | HIGH | Well-documented React performance issues |
IUM | Standard a| Accessibility | MED11y gaps in drag-drop interfaces |
