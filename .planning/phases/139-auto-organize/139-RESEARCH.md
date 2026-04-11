# Phase 139: Auto-Organize - Research

**Researched:** 2026-03-26
**Domain:** Drag-and-drop section reordering with @dnd-kit/sortable, default section order management, workflow step restructuring
**Confidence:** HIGH

## Summary

Phase 139 adds a dedicated Organize step with drag-and-drop reordering to the Quick Setup flow. The step reuses the existing `OrganizeSectionsStep` infrastructure, adding @dnd-kit/sortable drag handles and wiring the drag end handler to the existing `reorderSections` Redux action. Default section order for new drafts becomes Work History, Education, Skills, Projects (Training excluded). The Organize step sits between Quick Setup and Cover Letter in the 3-step streamlined flow.

**Primary recommendation:** Extend `OrganizeSectionsStep` with @dnd-kit/sortable drag handles mirroring the pattern in `BulletSelector.tsx`, update `DEFAULT_SECTIONS` order, and wire `DndContext.onDragEnd` to `reorderSections`.

---

## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** New drafts use default order: Work History, Education, Skills, Projects
- **D-02:** Training section excluded from default order (only appears when content exists)
- **D-03:** Contact Header is NOT part of reorderable sections (fixed at top)
- **D-04:** Organize step is middle of 3-step flow: Quick Setup, Organize, (optional Cover Letter), Review & Export
- **D-05:** Cover Letter step comes AFTER Organize step
- **D-06:** Reuses existing `OrganizeSectionsStep` infrastructure (no rebuild)
- **D-07:** Drag handles (grip icon) on left of each section card
- **D-08:** Uses @dnd-kit/sortable (already installed, no new packages)
- **D-09:** Up/Down buttons REMAIN alongside drag handles (both coexist)
- **D-10:** Visual feedback: card lifts with shadow on drag, drop zone highlights

### Deferred Ideas
- **D-11:** Smart defaults highlighting (DEF-02, DEF-03) — Phase 140
- **D-12:** Review & Confirmation summary + 30s undo — Phase 141
- **D-13:** Cover Letter step wiring to BuildResumeWorkflow — Phase 141

---

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| ORG-01 | Sections ordered in standard resume order by default: Work History, Education, Skills, Projects | Update `DEFAULT_SECTIONS` in `workflowUtils.ts`; verify `toInitialDraft` returns in correct order |
| ORG-03 | User can manually reorder sections via drag-and-drop on dedicated Organize step | Extend `OrganizeSectionsStep` with @dnd-kit/sortable; wire `onDragEnd` to `reorderSections` Redux action |

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @dnd-kit/sortable | 10.0.0 | Drag-and-drop section reordering | Already installed per v4.6 decision |
| @dnd-kit/core | 6.3.1 | DndContext, sensors, collision detection | Required peer of @dnd-kit/sortable |
| @dnd-kit/utilities | 3.2.2 | CSS.Transform.toString | Required for sortable item styling |

### Already Installed (verified in package.json)
```
@dnd-kit/core": "^6.3.1"
@dnd-kit/sortable": "^10.0.0"
@dnd-kit/utilities": "^3.2.2"
```
No new packages needed. No version verification required.

---

## Architecture Patterns

### Recommended Project Structure
No new files required. Key modification:
- `client/src/features/resumes/components/build-resume/steps/OrganizeSectionsStep.tsx` — add drag handles

### Pattern 1: @dnd-kit/sortable for Section Cards
**What:** Drag handles using `useSortable` hook with `SortableContext` and `verticalListSortingStrategy`
**When to use:** Section cards in `OrganizeSectionsStep` need drag-and-drop reordering
**Example:**
```tsx
// From BulletSelector.tsx (lines 15-31, 54-67, 128-135) — existing pattern to mirror
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";

// Sensors with pointer + keyboard support
const sensors = useSensors(
  useSensor(PointerSensor),
  useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
);

// Drag handle setup (inside SortableBulletItem)
const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: bullet.id });
const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

// In render:
<IconButton {...attributes} {...listeners} sx={{ cursor: "grab" }}>
  <DragIndicatorIcon />
</IconButton>

// Drag end handler
const handleDragEnd = (event: DragEndEvent) => {
  const { active, over } = event;
  if (over && active.id !== over.id) {
    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    dispatch(reorderSections({ from: oldIndex, to: newIndex }));
  }
};
```

### Pattern 2: Drag Visual Feedback
**What:** Card lifts with shadow during drag, drop zone highlights
**Implementation:** Apply `isDragging` state to Paper sx prop for shadow lift; apply highlighted border to drop target
**Reference:** `BulletSelector.tsx` line 66: `opacity: isDragging ? 0.5 : 1`

### Pattern 3: Up/Down Buttons Coexisting with Drag
**What:** Both Up/Down buttons AND drag handles coexist on section cards
**Current state:** `OrganizeSectionsStep` lines 96-113 already render Up/Down buttons
**Action:** Add drag handle to left of section card content, keep Up/Down on right

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Section reordering | Custom drag implementation | @dnd-kit/sortable | Keyboard accessibility, touch support, smooth animations already handled |
| Drag sensors | Custom pointer/keyboard handling | `useSensors(PointerSensor, KeyboardSensor)` | dnd-kit sensors handle edge cases |
| Reorder animation | Manual CSS transitions | dnd-kit `transition` prop | Built-in spring physics, handles cancel events |

---

## Common Pitfalls

### Pitfall 1: Drag Handle Overlapping Click Targets
**What goes wrong:** Drag handle `onMouseDown` suppresses the button's `onClick`, causing unexpected behavior when clicking instead of dragging
**Why it happens:** The `attributes` spread (`...attributes`) from `useSortable` includes `onMouseDown` which prevents click propagation
**How to avoid:** Apply drag listeners only to the drag handle IconButton, not to the entire Paper. The pattern in `BulletSelector.tsx` lines 128-136 is correct — `attributes` and `listeners` are spread only onto the `DragIndicatorIcon` IconButton

### Pitfall 2: Missing Key on Sortable Items
**What goes wrong:** React reconciliation fails, causing incorrect animations or stale DOM nodes
**Why it happens:** Using array index as key instead of stable section ID
**How to avoid:** Use `section.type ?? section.title` as key (already done at line 74 of `OrganizeSectionsStep.tsx`)

### Pitfall 3: Drop Zone Not Highlighted
**What goes wrong:** No visual feedback when dragging over a drop target
**Why it happens:** `DndContext` `onDragOver` not used to update active drop target state
**How to avoid:** Use `closestCenter` collision detection (already in `BulletSelector`) and add `isDragging` conditional styling to Paper

### Pitfall 4: Up/Down Buttons Disable State Incorrect After Drag
**What goes wrong:** After drag, button disabled state does not reflect new positions
**Why it happens:** Component re-renders but `disabled` props use stale index values
**How to avoid:** Always compute `disabled` from current `sections.length` and array index in render closure

---

## Code Examples

### Extending OrganizeSectionsStep with Drag-and-Drop
```tsx
// Key changes to OrganizeSectionsStep.tsx

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";

// Add sensors
const sensors = useSensors(
  useSensor(PointerSensor),
  useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
);

// Wrap section list in DndContext + SortableContext
// Add drag handle to each Paper
// onDragEnd dispatches reorderSections({ from, to })

// Sortable wrapper for each section card
function SortableSectionCard({ section, index, sections, onMove, onToggleVisibility }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: section.type ?? section.title });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <Paper
      ref={setNodeRef}
      style={style}
      sx={{
        p: 1.5,
        opacity: isDragging ? 0.5 : 1,
        boxShadow: isDragging ? 3 : 1,
        // ...existing styling
      }}
    >
      <Stack direction="row" alignItems="center">
        <IconButton size="small" {...attributes} {...listeners} sx={{ cursor: "grab", mr: 1 }}>
          <DragIndicatorIcon />
        </IconButton>
        {/* existing content */}
      </Stack>
    </Paper>
  );
}
```

### Update DEFAULT_SECTIONS Order
```ts
// workflowUtils.ts lines 55-85 — change order to Work History → Education → Skills → Projects
export const DEFAULT_SECTIONS: ResumeSectionNode[] = [
  { title: "Work History", bulletIds: [], visible: true, order: 0, type: "work-history" },
  { title: "Education", bulletIds: [], visible: true, order: 1, type: "education" },
  { title: "Skills", bulletIds: [], visible: true, order: 2, type: "skills" },
  { title: "Projects", bulletIds: [], visible: true, order: 3, type: "projects" },
  // Training removed from default — only appears when content exists per D-02
];
```

### Drag End Handler Wiring to Redux
```ts
// In OrganizeSectionsStep — handleDragEnd
const handleDragEnd = (event: DragEndEvent) => {
  const { active, over } = event;
  if (!over || active.id === over.id) return;

  const oldIndex = sections.findIndex((s) => (s.type ?? s.title) === active.id);
  const newIndex = sections.findIndex((s) => (s.type ?? s.title) === over.id);

  if (oldIndex !== -1 && newIndex !== -1) {
    dispatch(reorderSections({ from: oldIndex, to: newIndex }));
  }
};
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Section reordering via Up/Down buttons only | Drag handles + Up/Down buttons coexist | Phase 139 | Both mouse and keyboard/touch users served |
| DEFAULT_SECTIONS order: Work History, Skills, Projects, Training, Education | DEFAULT_SECTIONS order: Work History, Education, Skills, Projects | Phase 139 | Matches standard resume order per ORG-01 |
| Education step IS the organize step (misnamed) | Dedicated "Organize" step label in STAGES array | Phase 139 | Clarity for users navigating 3-step flow |

---

## Open Questions

1. **How does the 3-step flow integrate with BuildResumeWorkflow STAGES?**
   - What we know: STAGES currently has 8 entries. Phase 139 creates a dedicated Organize step but does not yet wire the 3-step flow (D-11, D-12, D-13 deferred to Phases 140/141).
   - What's unclear: Whether Phase 139 adds the Organize step as a new STAGES entry alongside existing steps, or whether the QuickSetupShell navigation bypasses STAGES entirely for the streamlined flow.
   - Recommendation: Focus on ORG-01 (default order) and ORG-03 (drag-and-drop) in OrganizeSectionsStep. The workflow step restructuring is Phase 141's scope (D-12, NAV-01).

2. **Training section exclusion — how is this enforced?**
   - What we know: D-02 says Training is excluded from default order; ORG-02 already shipped (empty sections visible with "Add" affordance).
   - What's unclear: Does `toInitialDraft` filter out Training when it has no content, or does it include it and let `visible: false` handle exclusion?
   - Recommendation: Check if Training is filtered in `toInitialDraft` or `mergeWorkHistoryBulletsIntoSections` — may need a filter for empty Training sections.

---

## Environment Availability

Step 2.6: SKIPPED (no external dependencies — code/config-only changes using existing @dnd-kit stack already installed)

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest + React Testing Library |
| Config file | `client/vitest.config.ts` |
| Quick run command | `npm test -- --run --reporter=verbose --testPathPattern="OrganizeSectionsStep"` |
| Full suite command | `npm test -- --run --reporter=verbose` |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| ORG-01 | Default sections in correct order: Work History, Education, Skills, Projects | unit | `vitest run --testNamePattern="default section order"` | Likely no |
| ORG-03 | Drag-and-drop reordering via @dnd-kit fires reorderSections | unit | `vitest run --testNamePattern="drag reorder"` | Likely no |

### Sampling Rate
- **Per task commit:** Quick run for affected test files
- **Per wave merge:** Full suite
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `client/src/features/resumes/components/build-resume/steps/__tests__/OrganizeSectionsStep.test.tsx` — covers ORG-01, ORG-03
- [ ] Framework install: already present in `client/package.json`

---

## Sources

### Primary (HIGH confidence)
- `OrganizeSectionsStep.tsx` (lines 1-125) — existing step to extend
- `BulletSelector.tsx` (lines 1-139) — @dnd-kit/sortable pattern to mirror
- `builderSlice.ts` (lines 113-121) — existing `reorderSections` Redux action
- `workflowUtils.ts` (lines 55-85) — `DEFAULT_SECTIONS` to update
- `package.json` — @dnd-kit versions confirmed: core 6.3.1, sortable 10.0.0, utilities 3.2.2
- `BuildResumeWorkflow.tsx` (lines 71-80) — STAGES array showing "education" step labeled "Organize"
- `EducationStep.tsx` — wrapper that renders `OrganizeSectionsStep`

### Secondary (MEDIUM confidence)
- Phase 138 context D-09 — deferred drag-and-drop to Phase 139

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all packages already installed and verified
- Architecture: HIGH — existing code to extend, clear pattern to mirror
- Pitfalls: HIGH — BulletSelector provides a tested reference implementation

**Research date:** 2026-03-26
**Valid until:** 2026-04-25 (30 days — technology stable, no fast-moving changes expected)
