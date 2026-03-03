# Phase 24: Section Management - Research

**Researched:** 2026-03-02
**Domain:** React Drag-and-Drop UI, MUI Components
**Confidence:** HIGH

## Summary

Phase 24 adds drag-drop reordering and visibility toggles to Work History entries within the WorkHistorySelector component. The project already uses @dnd-kit for section reordering in ResumeBuilder.tsx, providing a direct pattern to follow. The implementation requires enhancing the existing WorkHistorySelector with @dnd-kit sortable, adding visibility state management, and integrating with the global section visibility toggle. No new dependencies are needed.

**Primary recommendation:** Apply the existing @dnd-kit sortable pattern from ResumeBuilder.tsx (lines 60-139) to WorkHistorySelector, adding local visibility state and eye icon toggles per job entry.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Use @dnd-kit sortable pattern (already installed)
- Visual feedback: item elevates with shadow while dragging, placeholder shows drop zone
- Smooth 200ms animations for reordering
- Drag handle icon (six dots / grip icon) on left side of each job entry
- Works within the existing WorkHistorySelector accordion layout
- Eye icon toggle button on each job entry (right side, next to bullet count chip)
- Toggle button uses outlined icon when visible, filled when hidden
- Hidden jobs remain visible in selector but styled with reduced opacity (0.5) and strikethrough on company name
- Hidden jobs are excluded from PDF output and resume preview
- Per-job visibility stored in local component state (not persisted to backend in this phase)
- Order changes apply immediately to local state in ResumeBuilder
- Order is NOT persisted to backend in this phase

### Claude's Discretion
- Exact drag-drop animation timing
- Specific opacity value for hidden items (within MUI theme)
- Whether to show hidden jobs in collapsed or expanded accordion state
- Keyboard accessibility for drag-drop
- Exact styling of drag handle

### Deferred Ideas (OUT OF SCOPE)
- Backend persistence for job order — future phase
- Backend persistence for visibility toggle — future phase
- Apply visibility to Work History management page (not just resume builder) — separate phase
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| SECT-01 | User can reorder work history entries via drag-drop | @dnd-kit/sortable already in use; SortableSection pattern from ResumeBuilder.tsx provides exact implementation reference |
| SECT-02 | User can toggle visibility of individual job entries | Local useState for visibility map; Eye icon toggle with outlined/filled states per CONTEXT.md; MUI Chip styling for opacity/strikethrough |
| SECT-03 | Work History section respects global section visibility toggle | ResumeBuilder already has section visibility at lines 308-315; need to pass visibility prop to WorkHistorySelector and filter hidden jobs from selection |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @dnd-kit/core | ^6.3.1 | Drag-and-drop context and sensors | Already installed; industry standard for React DnD |
| @dnd-kit/sortable | ^10.0.0 | Sortable list behavior | Already installed; provides useSortable hook |
| @dnd-kit/utilities | ^3.2.2 | CSS transform utilities | Already installed; provides CSS.Transform |
| React useState | built-in | Local visibility state | Standard React pattern |
| MUI IconButton | @mui/material | Toggle buttons | Already in project |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @mui/icons-material | latest | Eye icons (VisibilityIcon) | For visibility toggle buttons |
| MUI Chip | @mui/material | Bullet count display | Already used in WorkHistorySelector |
| MUI Accordion | @mui/material | Job entry containers | Already used in WorkHistorySelector |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| @dnd-kit/sortable | react-beautiful-dnd | Deprecated; maintenance issues |
| @dnd-kit/sortable | @hello-pangea/dnd | Fork of react-beautiful-dnd; less React 18 optimization |
| Custom drag-drop | Built-in HTML5 DnD | More boilerplate; poor touch support |

**Installation:**
```bash
# No new packages needed - all already installed
# Verify with:
ls client/node_modules/@dnd-kit
```

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/resumes/components/
├── WorkHistorySelector.tsx      # MODIFIED: add DnD + visibility
├── ResumeBuilder.tsx            # MODIFIED: pass section visibility to selector
└── ...
```

### Pattern 1: Sortable Work History Items

The existing ResumeBuilder.tsx already implements this pattern (lines 60-139). Here's the structure:

```typescript
// Source: /client/src/features/resumes/components/ResumeBuilder.tsx (lines 60-139)
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Sortable wrapper component
function SortableJobItem({ job, ...props }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: job.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <Box ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {/* Job content */}
    </Box>
  );
}

// Usage in component
const sensors = useSensors(
  useSensor(PointerSensor),
  useSensor(KeyboardSensor, {
    coordinateGetter: sortableKeyboardCoordinates,
  })
);

<DndContext
  sensors={sensors}
  collisionDetection={closestCenter}
  onDragEnd={handleDragEnd}
>
  <SortableContext
    items={workHistory.map(j => j.id)}
    strategy={verticalListSortingStrategy}
  >
    {workHistory.map(job => (
      <SortableJobItem key={job.id} job={job} />
    ))}
  </SortableContext>
</DndContext>
```

### Pattern 2: Visibility Toggle per Job

```typescript
// Local state in WorkHistorySelector
const [jobVisibility, setJobVisibility] = useState<Record<string, boolean>>({});

// Toggle handler
const handleToggleVisibility = (jobId: string) => {
  setJobVisibility(prev => ({
    ...prev,
    [jobId]: !prev[jobId]
  }));
};

// In job item render - use VisibilityOffIcon (filled) when hidden
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

<IconButton onClick={() => handleToggleVisibility(job.id)}>
  {jobVisibility[job.id] === false ? (
    <VisibilityOffIcon />
  ) : (
    <VisibilityIcon />
  )}
</IconButton>

// Styling for hidden jobs
<Accordion
  sx={{
    opacity: jobVisibility[job.id] === false ? 0.5 : 1,
    '& .company-name': {
      textDecoration: jobVisibility[job.id] === false ? 'line-through' : 'none',
    }
  }}
>
```

### Pattern 3: Filtering Hidden Jobs from Selection

```typescript
// When passing selected bullets to parent, filter hidden
const visibleSelectedBullets = selectedBulletIds.filter(bulletId => {
  const job = workHistory.find(j => j.bullets?.some(b => b.id === bulletId));
  return job && jobVisibility[job.id] !== false;
});
```

### Anti-Patterns to Avoid
- **Using HTML5 drag-drop native API:** Less accessible, poor mobile support, more boilerplate
- **Storing visibility in WorkHistory type directly:** CONTEXT.md specifies local component state only
- **Persisting order to backend:** CONTEXT.md specifies session-only
- **Using deprecated react-beautiful-dnd:** No longer maintained, has React 18 issues

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Drag-drop reordering | Custom pointer event handlers | @dnd-kit/sortable | Already installed; handles accessibility, touch, animations |
| Sortable list | Custom array manipulation | arrayMove from @dnd-kit/sortable | Handles all edge cases |
| CSS transforms | Manual transform strings | CSS.Transform from @dnd-kit/utilities | Cross-browser compatible |

**Key insight:** The project already has @dnd-kit fully integrated in ResumeBuilder.tsx. Reusing this exact pattern ensures consistency and reduces learning curve.

## Common Pitfalls

### Pitfall 1: Drag Handle Conflicts with Accordion Expand
**What goes wrong:** Clicking drag handle also expands/collapses the accordion
**Why it happens:** Event propagation from IconButton to AccordionSummary
**How to avoid:** Use `e.stopPropagation()` on drag handle click
**Warning signs:** Accordion expands when trying to drag

### Pitfall 2: SortableContext Requires Unique IDs
**What goes wrong:** Items don't reorder properly
**Why it happens:** Duplicate or unstable IDs
**How to avoid:** Use job.id (which comes from database) as SortableContext item ID
**Warning signs:** Multiple items jumping during drag

### Pitfall 3: Hidden Jobs Still Selected in Bullet Dropdown
**What goes wrong:** Users can select bullets from hidden jobs
**How to avoid:** Filter hidden jobs from dropdown source; update context from CONTEXT.md: "Hidden jobs do NOT appear in bullet selection dropdowns"

### Pitfall 4: State Not Resetting on Work History Load
**What goes wrong:** Visibility state persists across different resumes
**How to avoid:** Reset visibility state when workHistory prop changes (useEffect with workHistory as dependency)

## Code Examples

### Complete WorkHistorySelector Enhancement (Conceptual)

```typescript
// Modified WorkHistorySelector.tsx
import { useState, useEffect, useCallback } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import { getWorkHistoryList, type WorkHistory, type Bullet } from '../../../services/workHistory';

interface WorkHistorySelectorProps {
  selectedBulletIds: string[];
  onSelectionChange: (ids: string[]) => void;
  sectionVisible?: boolean; // From SECT-03 - global toggle
}

// NEW: Sortable Accordion wrapper
function SortableJobAccordion({
  job,
  isVisible,
  onToggleVisibility,
  ...accordionProps
}: any) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: job.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : (isVisible === false ? 0.5 : 1),
  };

  return (
    <Box ref={setNodeRef} style={style} {...attributes}>
      {/* Drag handle and content - see Pattern 1 */}
    </Box>
  );
}

export default function WorkHistorySelector({
  selectedBulletIds,
  onSelectionChange,
  sectionVisible = true,
}: WorkHistorySelectorProps) {
  const [workHistory, setWorkHistory] = useState<WorkHistory[]>([]);
  const [jobVisibility, setJobVisibility] = useState<Record<string, boolean>>({});
  // ... existing loading/error state

  // Sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Reset visibility when work history loads
  useEffect(() => {
    setJobVisibility({});
  }, [workHistory]);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = workHistory.findIndex((j) => j.id === active.id);
      const newIndex = workHistory.findIndex((j) => j.id === over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        setWorkHistory((prev) => arrayMove(prev, oldIndex, newIndex));
      }
    }
  }, [workHistory]);

  const handleToggleVisibility = (jobId: string) => {
    setJobVisibility((prev) => ({
      ...prev,
      [jobId]: prev[jobId] === false ? true : false,
    }));
  };

  // Filter bullets from hidden jobs for selection display
  const visibleSelectedCount = selectedBulletIds.filter((bulletId) => {
    const job = workHistory.find((j) => j.bullets?.some((b) => b.id === bulletId));
    return job && jobVisibility[job.id] !== false;
  }).length;

  if (!sectionVisible) {
    return null; // SECT-03: Respect global visibility
  }

  return (
    <Paper>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={workHistory.map((j) => j.id)}
          strategy={verticalListSortingStrategy}
        >
          {/* Render SortableJobAccordion for each job */}
        </SortableContext>
      </DndContext>
    </Paper>
  );
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| react-beautiful-dnd | @dnd-kit | 2023+ | Better React 18 support, modular packages |
| Redux for DnD state | Local useState + callbacks | 2022+ | Simpler for single-component needs |
| Custom visibility | Component-level visibility prop | Current | Follows React composition pattern |

**Deprecated/outdated:**
- react-beautiful-dnd: No longer maintained, has React 18 StrictMode issues
- react-dnd: Higher learning curve, overkill for simple sortable lists

## Open Questions

1. **Should hidden jobs be collapsed by default?**
   - What we know: CONTEXT.md says reduced opacity + strikethrough
   - What's unclear: Whether accordion should start collapsed
   - Recommendation: Keep current state (expanded if was expanded) - no change needed

2. **How to handle visibility in bullet selection dropdowns?**
   - What we know: CONTEXT.md says "Hidden jobs do NOT appear in bullet selection dropdowns"
   - What's unclear: Whether to filter at selection time or hide jobs entirely
   - Recommendation: Filter workHistory passed to dropdown - only show visible jobs' bullets

3. **Keyboard accessibility for drag-drop?**
   - What we know: @dnd-kit provides KeyboardSensor
   - What's unclear: Whether Enter/Space should activate drag
   - Recommendation: Keep default @dnd-kit behavior - already handles this

## Sources

### Primary (HIGH confidence)
- Existing codebase: /client/src/features/resumes/components/ResumeBuilder.tsx - SortableSection pattern
- Existing codebase: /client/src/features/resumes/components/WorkHistorySelector.tsx - Current implementation
- @dnd-kit documentation: https://docs.dndkit.com - Sortable hook API
- MUI Icons: https://mui.com/material-ui/material-icons/ - Visibility/VisibilityOff

### Secondary (MEDIUM confidence)
- Context7 @dnd-kit/sortable documentation (would verify if needed)

### Tertiary (LOW confidence)
- None required - existing codebase patterns are authoritative

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - @dnd-kit already installed and used in project
- Architecture: HIGH - Existing pattern directly applicable
- Pitfalls: HIGH - Common issues well-documented, existing code shows correct patterns

**Research date:** 2026-03-02
**Valid until:** 2026-04-02 (30 days - @dnd-kit is stable library)
