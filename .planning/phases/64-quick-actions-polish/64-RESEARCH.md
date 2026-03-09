# Phase 64: Quick Actions & Polish - Research

**Researched:** 2026-03-08
**Domain:** React/MUI UI Polish for Kanban Board
**Confidence:** HIGH

## Summary

This phase adds UI polish to the existing Applications feature: quick stage advancement buttons, empty states, and visual improvements. The codebase already has solid foundations - Kanban with @dnd-kit, List view with MUI Table, and basic stage color coding via Chips. The key insights are:

1. **Hover actions** should use `opacity` + `transition` (not `display`), preserving layout during animation
2. **Empty states** need call-to-action buttons, not just messages - users should know what to do next
3. **Stage columns** should use background colors for visual distinction, not just text
4. **Quick actions** require careful event handling to avoid conflicting with drag-and-drop

**Primary recommendation:** Implement hover actions with CSS opacity transitions, add empty states with CTA buttons in both views, and use colored column backgrounds for stage distinction.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @mui/material | ^5.x | UI components | Project uses MUI v5 |
| @dnd-kit/core | ^6.x | Drag and drop | Already in use for Kanban |
| @dnd-kit/sortable | ^7.x | Sortable lists | Already in use |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @mui/icons-material | ^5.x | Icons for actions | Quick action buttons |
| @mui/lab | ^5.x | Badge component | Stage column counts |

**Installation:**
```bash
npm install @mui/icons-material @mui/lab
```
(Assuming icons/lab already installed - verify with `npm list @mui/icons-material`)

## Architecture Patterns

### Recommended Project Structure
```
src/features/applications/
├── components/
│   ├── ApplicationKanban.tsx      # Add hover actions + empty state + colored columns
│   ├── ApplicationList.tsx        # Add empty state with CTA
│   ├── QuickActionButtons.tsx     # NEW - reusable quick action component
│   ├── EmptyState.tsx             # NEW - reusable empty state component
│   └── StageIndicator.tsx         # NEW - visual stage indicator on cards
```

### Pattern 1: Hover Actions with Opacity Transition

**What:** Show action buttons on card hover using smooth opacity transition

**When to use:** When action buttons should be hidden by default but visible on hover

**Why:** Using `display: none` causes layout shifts; opacity allows smooth animation

**Example:**
```tsx
// Source: MUI Box sx prop API
<Box
  sx={{
    display: 'flex',
    gap: 1,
    opacity: 0,
    transition: 'opacity 0.2s ease-in-out',
    '.MuiCard-root:hover &': {
      opacity: 1,
    },
  }}
>
  <IconButton size="small" onClick={handleAdvance}>
    <ArrowForwardIcon />
  </IconButton>
</Box>
```

**Critical for this phase:** The hover actions must NOT interfere with drag-and-drop. The `...listeners` on the Card should take precedence, or use a separate "grab handle" for dragging.

### Pattern 2: Empty State with Call-to-Action

**What:** Display helpful message + primary action button when no content exists

**When to use:** Both Kanban and List views when no applications exist

**Example:**
```tsx
// Source: Common React/MUI pattern
<Box
  sx={{
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    py: 8,
    gap: 2,
  }}
>
  <InboxIcon sx={{ fontSize: 64, color: 'text.secondary', opacity: 0.5 }} />
  <Typography variant="h6" color="text.secondary">
    No applications yet
  </Typography>
  <Typography variant="body2" color="text.secondary">
    Start tracking your job applications by adding your first one.
  </Typography>
  <Button variant="contained" startIcon={<AddIcon />} onClick={onAddApplication}>
    Add Your First Application
  </Button>
</Box>
```

### Pattern 3: Colored Stage Columns

**What:** Add distinct background colors to each Kanban column for visual differentiation

**When to use:** Kanban view for better visual scanning of stages

**Example:**
```tsx
// Source: MUI theme customization pattern
const STAGE_COLORS = {
  APPLIED: '#E3F2FD',      // light blue
  INTERVIEW: '#FFF3E0',    // light orange
  OFFER: '#E8F5E9',        // light green
  REJECTED: '#FFEBEE',     // light red
  GHOSTED: '#F5F5F5',      // light gray
};

// Apply to KanbanColumn
<Box sx={{ bgcolor: STAGE_COLORS[stage], borderRadius: 2, p: 1 }}>
```

### Pattern 4: Quick Stage Advancement

**What:** Buttons to move application to next/previous stage without drag-and-drop

**When to use:** Users want quick actions without the friction of dragging

**Implementation considerations:**
- Check stage boundaries (can't advance from OFFER, can't go back from APPLIED)
- Show confirmation for sensitive moves (e.g., moving to REJECTED)
- Disable buttons when at boundary stages

**Example:**
```tsx
const STAGE_ORDER = ['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED', 'GHOSTED'];

const handleAdvance = () => {
  const currentIndex = STAGE_ORDER.indexOf(application.stage);
  if (currentIndex < STAGE_ORDER.length - 1) {
    onUpdateStage(application.id, STAGE_ORDER[currentIndex + 1]);
  }
};

const handleGoBack = () => {
  const currentIndex = STAGE_ORDER.indexOf(application.stage);
  if (currentIndex > 0) {
    onUpdateStage(application.id, STAGE_ORDER[currentIndex - 1]);
  }
};
```

### Anti-Patterns to Avoid

1. **Using display: none for hover states:** Causes layout recalculation and jerky animations. Use opacity instead.

2. **Blocking drag with hover actions:** If hover actions cover the entire card, they block dnd-kit's drag listeners. Use a grab handle or ensure event propagation is correct.

3. **Empty state without CTA:** Simply showing "No items" with no way to add items frustrates users. Always provide a clear action.

4. **Hardcoding stage colors in multiple places:** Already happening (getStageColor function is duplicated in ApplicationKanban and ApplicationList). Extract to shared utility.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Hover animation | Custom CSS keyframes | MUI sx `opacity + transition` | Built-in, performant, consistent with theme |
| Drag-and-drop | Custom DnD or other library | @dnd-kit (already in use) | Already installed, well-maintained |
| Stage color mapping | Custom color objects in each component | Shared `useStageColors` hook | DRY, consistency across views |
| Empty state layout | Custom Flexbox layouts | MUI Box + custom EmptyState component | Reusable, consistent styling |

**Key insight:** The project already uses @dnd-kit. The main work is UI polish - hover states, empty states, and color coding. These are solved problems in MUI.

## Common Pitfalls

### Pitfall 1: Hover Actions Blocking Drag

**What goes wrong:** Adding buttons with onClick handlers to the card prevents dnd-kit from receiving pointer events for dragging

**Why it happens:** MUI IconButton captures pointer events, preventing the Card's {...listeners} from working

**How to avoid:**
```tsx
// WRONG - buttons block drag
<Card onClick={handleEdit}>
  <IconButton onClick={handleDelete} />  {/* Blocks drag! */}
</Card>

// CORRECT - use stopPropagation or separate grab handle
<Card {...attributes} {...listeners} onClick={handleEdit}>
  <IconButton onClick={(e) => { e.stopPropagation(); handleDelete(); }} />
</Card>
```

**Or use a dedicated grab handle:**
```tsx
<Card>
  <Box {...attributes} {...listeners} sx={{ cursor: 'grab' }}>
    {/* Card content */}
  </Box>
  <IconButton onClick={handleDelete} sx={{ position: 'absolute' }} />
</Card>
```

### Pitfall 2: Duplicate Stage Color Logic

**What goes wrong:** getStageColor function is defined in both ApplicationKanban.tsx and ApplicationList.tsx

**Why it happens:** Not extracting shared utilities during initial implementation

**How to avoid:** Create shared hook or utility:
```tsx
// src/features/applications/hooks/useStageColors.ts
export const STAGE_COLORS = {
  APPLIED: 'info',
  INTERVIEW: 'warning',
  OFFER: 'success',
  REJECTED: 'error',
  GHOSTED: 'default',
} as const;

export function useStageColors() {
  return useMemo(() => ({
    getChipColor: (stage: string) => STAGE_COLORS[stage as keyof typeof STAGE_COLORS] || 'default',
    getColumnBgColor: (stage: string) => { /* ... */ },
  }), []);
}
```

### Pitfall 3: Empty State Not Matching View Context

**What goes wrong:** Empty state shows generic message without context of current filter/view

**Why it happens:** Not passing filter context to empty state

**How to avoid:** Pass current filters to empty state:
```tsx
{applications.length === 0 ? (
  <EmptyState
    title={hasActiveFilters ? "No applications match your filters" : "No applications yet"}
    message={hasActiveFilters ? "Try adjusting your filters" : "Start by adding your first job application"}
    actionLabel={hasActiveFilters ? "Clear Filters" : "Add Application"}
    onAction={hasActiveFilters ? onClearFilters : onAddApplication}
  />
) : (
  // render view
)}
```

### Pitfall 4: Stage Column Count Doesn't Update Optimistically

**What goes wrong:** After drag-and-drop, column count shows wrong number until refetch

**Why it happens:** UI shows stale count from props, not updated local state

**How to avoid:** Use local state for optimistic updates (already done in ApplicationKanban with `localApplications`):
```tsx
// Ensure column counts use localApplications
const columnApps = (localApplications ?? applications).filter(app => app.stage === stage);
<Chip label={columnApps.length} />
```

## Code Examples

### Reusable Quick Action Buttons Component

```tsx
// Source: MUI IconButton + opacity pattern
import { IconButton, Tooltip } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

interface QuickActionButtonsProps {
  stage: string;
  onAdvance: () => void;
  onGoBack: () => void;
}

const STAGE_ORDER = ['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED', 'GHOSTED'];

export function QuickActionButtons({ stage, onAdvance, onGoBack }: QuickActionButtonsProps) {
  const currentIndex = STAGE_ORDER.indexOf(stage);
  const canAdvance = currentIndex < STAGE_ORDER.length - 1 && stage !== 'GHOSTED';
  const canGoBack = currentIndex > 0 && stage !== 'APPLIED';

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 0.5,
        opacity: 0,
        transition: 'opacity 0.2s',
        '.MuiCard-root:hover &': { opacity: 1 },
      }}
    >
      <Tooltip title="Move to previous stage">
        <span>
          <IconButton size="small" onClick={onGoBack} disabled={!canGoBack}>
            <ArrowBackIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title="Move to next stage">
        <span>
          <IconButton size="small" onClick={onAdvance} disabled={!canAdvance}>
            <ArrowForwardIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
    </Box>
  );
}
```

### Reusable Empty State Component

```tsx
// Source: MUI Box + Button pattern
import { Box, Typography, Button } from '@mui/material';
import InboxIcon from '@mui/icons-material/Inbox';

interface EmptyStateProps {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export function EmptyState({ title, message, actionLabel, onAction, icon }: EmptyStateProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        py: 8,
        px: 2,
        gap: 2,
      }}
    >
      {icon || <InboxIcon sx={{ fontSize: 64, color: 'text.secondary', opacity: 0.5 }} />}
      <Typography variant="h6" color="text.secondary" textAlign="center">
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ maxWidth: 400 }}>
        {message}
      </Typography>
      {actionLabel && onAction && (
        <Button variant="contained" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </Box>
  );
}
```

### Stage Column with Color + Count

```tsx
// Source: MUI Box + Chip pattern
import { useMemo } from 'react';

const STAGE_CONFIG = {
  APPLIED: { bgcolor: '#E3F2FD', label: 'Applied' },
  INTERVIEW: { bgcolor: '#FFF3E0', label: 'Interview' },
  OFFER: { bgcolor: '#E8F5E9', label: 'Offer' },
  REJECTED: { bgcolor: '#FFEBEE', label: 'Rejected' },
  GHOSTED: { bgcolor: '#F5F5F5', label: 'Ghosted' },
};

interface KanbanColumnProps {
  stage: keyof typeof STAGE_CONFIG;
  applications: Application[];
}

export function KanbanColumn({ stage, applications }: KanbanColumnProps) {
  const config = STAGE_CONFIG[stage];
  const count = applications.length;

  return (
    <Box sx={{ bgcolor: config.bgcolor, borderRadius: 2, p: 1, minWidth: 280 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="subtitle2" fontWeight="bold">
          {config.label}
        </Typography>
        <Chip label={count} size="small" variant="outlined" />
      </Box>
      {/* Column content */}
    </Box>
  );
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| display: none for hover | opacity + transition | ~MUI v5 | Smoother animations, no layout shifts |
| Hardcoded colors | Theme + centralized config | Best practice | Consistency, easy theming |
| Inline empty state | Reusable EmptyState component | Modern React | DRY, testable |

**Deprecated/outdated:**
- None specific to this phase - all patterns are current best practices

## Open Questions

1. **Quick actions visibility**
   - What we know: Users want quick stage advancement from cards
   - What's unclear: Should quick action buttons always show, or only on hover?
   - Recommendation: Start with hover (APP-17), measure user feedback, consider making persistent if hover is problematic

2. **Stage color palette**
   - What we know: MUI Chip colors (info, warning, success, error, default) exist
   - What's unclear: Are these colors accessible for colorblind users?
   - Recommendation: Add text labels (e.g., "INTERVIEW" chip) + consider adding icons if accessibility is a concern

3. **Empty state behavior when filtered**
   - What we know: Empty state shows when applications.length === 0
   - What's unclear: Should empty state adapt when filters return 0 results vs. no applications at all?
   - Recommendation: Check for active filters and customize message (see Pitfall 3)

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest (existing in client) |
| Config file | client/vitest.config.ts |
| Quick run command | `npm run test:ci -- --run` from client/ |
| Full suite command | `npm run test:ci` from client/ |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|--------------|
| APP-15 | Quick advance to next stage | unit | `npm run test:ci -- --run src/features/applications/components/__tests__/QuickActionButtons.test.tsx` | New file needed |
| APP-16 | Quick move to previous stage | unit | Same as above | New file needed |
| APP-17 | Quick action buttons on hover | unit | `npm run test:ci -- --run src/features/applications/components/__tests__/ApplicationCard.test.tsx` | New file needed |
| APP-18 | Empty Kanban state | unit | `npm run test:ci -- --run src/features/applications/components/__tests__/EmptyState.test.tsx` | New file needed |
| APP-19 | Empty list state | unit | Same as above | New file needed |
| APP-20 | Stage column counts | unit | `npm run test:ci -- --run src/features/applications/components/__tests__/ApplicationKanban.test.tsx` | Existing, extend |
| APP-21 | Distinct stage colors | unit | `npm run test:ci -- --run src/features/applications/components/__tests__/StageColors.test.tsx` | New file needed |
| APP-22 | Stage indicator on cards | unit | `npm run test:ci -- --run src/features/applications/components/__tests__/ApplicationCard.test.tsx` | New file needed |

### Sampling Rate
- **Per task commit:** `npm run test:ci -- --run` from client/ (quick)
- **Per wave merge:** Full test suite
- **Phase gate:** Full suite green before /gsd:verify-work

### Wave 0 Gaps
- [ ] `src/features/applications/components/__tests__/QuickActionButtons.test.tsx` - covers APP-15, APP-16
- [ ] `src/features/applications/components/__tests__/EmptyState.test.tsx` - covers APP-18, APP-19
- [ ] `src/features/applications/components/__tests__/StageColors.test.tsx` - covers APP-21
- [ ] `src/features/applications/components/__tests__/ApplicationCard.test.tsx` - covers APP-17, APP-22
- [ ] `src/features/applications/hooks/useStageColors.ts` - shared color utility (optional, recommended)

## Sources

### Primary (HIGH confidence)
- [MUI Box sx prop](https://mui.com/material-ui/react-box/) - hover opacity pattern
- [MUI Card component](https://mui.com/material-ui/react-card/) - Card styling API
- [dnd-kit sortable preset](https://dndkit.com/presets/sortable) - Kanban column pattern
- [MUI Badge component](https://mui.com/material-ui/react-badge/) - count display

### Secondary (MEDIUM confidence)
- [MUI IconButton](https://mui.com/material-ui/react-icon-button/) - action button styling
- [MUI Chip component](https://mui.com/material-ui/react-chip/) - stage labels
- Existing codebase patterns in ApplicationKanban.tsx and ApplicationList.tsx

### Tertiary (LOW confidence)
- General React/Kanban UI patterns (common knowledge, not source-specific)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - MUI/dnd-kit already in use
- Architecture: HIGH - clear component patterns from MUI docs
- Pitfalls: HIGH - based on existing code issues (duplicate getStageColor) + MUI API specifics

**Research date:** 2026-03-08
**Valid until:** 30 days for MUI v5 stable API (no breaking changes expected)
