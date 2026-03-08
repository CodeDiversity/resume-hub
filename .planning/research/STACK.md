# Stack Research: Kanban UX Refresh

**Domain:** React Kanban Board Enhancement
**Researched:** 2026-03-08
**Confidence:** HIGH

## Recommendation Summary

The existing stack is sufficient for the Kanban UX refresh. No new libraries are required. The main work is fixing the dnd-kit implementation (columns need to be droppable containers) and leveraging already-installed `@mui/x-charts` for stats.

## Current Stack Status

| Technology | Current Version | Status |
|------------|------------------|--------|
| React | 19.2.0 | Current |
| MUI | 7.3.8 | Current |
| @dnd-kit/core | 6.3.1 | Current |
| @dnd-kit/sortable | 10.0.0 | Current |
| @dnd-kit/utilities | 3.2.2 | Current |
| @mui/x-charts | 8.27.0 | Already installed |
| RTK Query | 2.11.2 | Already installed |

## Required Changes

### 1. Fix Drag-and-Drop: Add Droppable Column Containers

**Current Problem:** The ApplicationKanban component uses `SortableContext` for cards but the column containers are not droppable. This breaks cross-column drag-and-drop.

**Solution:** Add `useDroppable` to each column:

```typescript
import { useDroppable } from '@dnd-kit/core';

// Inside each column map:
const { setNodeRef } = useDroppable({
  id: stage,
});

// In the column Box:
<Box ref={setNodeRef} key={stage} ... >
```

This is the standard dnd-kit pattern for Kanban boards with multiple columns.

### 2. Stats: Use Already-Installed @mui/x-charts

The project already has `@mui/x-charts@8.27.0` installed. Use this for stats visualization:

- `BarChart` for stage distribution
- `PieChart` for response rate visualization
- Integrates seamlessly with MUI theming

No additional charting library needed.

### 3. Search and Filter: Use MUI + React State

No new library required. Use:

- `TextField` from `@mui/material` with `InputAdornment` for search icon
- `FormControl` + `Select` + `MenuItem` for stage filtering
- `ToggleButtonGroup` for view switching (Kanban/List)

Implement filtering in the parent component using React state, combined with RTK Query's cached data.

### 4. Quick Stage-Change Buttons

No library needed. This is a UI pattern:

- Add small icon buttons on each card (chevron icons)
- Click triggers `onUpdateStage` with next/previous stage
- Use MUI `IconButton` with `Tooltip`

### 5. Empty States and Visual Hierarchy

No new library needed. Use:

- MUI `Box` with `sx={{ textAlign: 'center', py: 8 }}` for empty states
- `Typography` for messaging
- `Button` with `variant="contained"` for CTAs
- Stage-specific icons from `@mui/icons-material` for visual distinction

## Recommended Stack

### Core Technologies (No Changes)

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| React | 19.2.0 | UI Framework | Already current |
| MUI | 7.3.8 | Component Library | Already current |
| @dnd-kit/core | 6.3.1 | Drag-and-drop foundation | Already current |
| @dnd-kit/sortable | 10.0.0 | Sortable list strategy | Already current |
| @dnd-kit/utilities | 3.2.2 | CSS transform utilities | Already current |
| RTK Query | 2.11.2 | Server state management | Already current |

### Already Installed Libraries to Use

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @mui/x-charts | 8.27.0 | Stats visualization | For stats overview cards |
| @mui/icons-material | 7.3.8 | Icons | For stage icons, quick actions |

### No New Libraries Required

| Library | Why Not Needed |
|---------|----------------|
| react-beautiful-dnd | Deprecated, dnd-kit is the modern replacement |
| @dnd-kit/sortable (additional) | Already installed |
| @dnd-kit/modifiers | Not needed for basic Kanban |
| react-query | RTK Query already handles caching |
| fuse.js | Simple filtering can use native Array methods |
| lodash.debounce | Can use native implementation or useDeferredValue |

## Installation

No new packages needed. Verify current versions:

```bash
# Already installed - verify
npm list @dnd-kit/core @dnd-kit/sortable @mui/x-charts

# If needed, install/update
npm install @dnd-kit/core@^6.3.1 @dnd-kit/sortable@^10.0.0 @mui/x-charts@^8.27.0
```

## Integration Patterns

### Kanban Column with Droppable

```typescript
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

function KanbanColumn({ stage, applications }) {
  const { setNodeRef } = useDroppable({ id: stage });

  return (
    <Box ref={setNodeRef} sx={{ minWidth: 280, bgcolor: '#f5f5f5', borderRadius: 2, p: 1 }}>
      <Typography variant="subtitle2" fontWeight="bold">
        {stage}
      </Typography>
      <SortableContext
        items={applications.map(app => app.id)}
        strategy={verticalListSortingStrategy}
      >
        {applications.map(app => (
          <ApplicationCard key={app.id} application={app} />
        ))}
      </SortableContext>
    </Box>
  );
}
```

### Stats Card with MUI X Charts

```typescript
import { BarChart } from '@mui/x-charts';

function StatsOverview({ applications }) {
  const stageCounts = STAGES.map(stage =>
    applications.filter(app => app.stage === stage).length
  );

  return (
    <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
      <Card sx={{ flex: 1 }}>
        <CardContent>
          <Typography variant="h4">{applications.length}</Typography>
          <Typography color="text.secondary">Total Applications</Typography>
        </CardContent>
      </Card>
      <Card sx={{ flex: 2 }}>
        <CardContent>
          <BarChart
            xAxis={[{ scaleType: 'band', data: STAGES.map(s => s.toLowerCase()) }]}
            series={[{ data: stageCounts }]}
            height={150}
          />
        </CardContent>
      </Card>
    </Box>
  );
}
```

### Search and Filter Bar

```typescript
import { TextField, FormControl, Select, MenuItem, ToggleButtonGroup, ToggleButton } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ViewKanbanIcon from '@mui/icons-material/ViewKanban';
import ViewListIcon from '@mui/icons-material/ViewList';

function FilterBar({ search, onSearchChange, stageFilter, onStageFilter, view, onViewChange }) {
  return (
    <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
      <TextField
        size="small"
        placeholder="Search applications..."
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        InputProps={{
          startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment>,
        }}
      />
      <FormControl size="small" sx={{ minWidth: 120 }}>
        <Select value={stageFilter} onChange={(e) => onStageFilter(e.target.value)}>
          <MenuItem value="all">All Stages</MenuItem>
          {STAGES.map(stage => (
            <MenuItem key={stage} value={stage}>{stage}</MenuItem>
          ))}
        </Select>
      </FormControl>
      <ToggleButtonGroup value={view} exclusive onChange={(_, v) => v && onViewChange(v)}>
        <ToggleButton value="kanban"><ViewKanbanIcon /></ToggleButton>
        <ToggleButton value="list"><ViewListIcon /></ToggleButton>
      </ToggleButtonGroup>
    </Box>
  );
}
```

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| react-beautiful-dnd | Deprecated, not maintained | @dnd-kit (already installed) |
| @hello-pangea/dnd | Fork of deprecated library | @dnd-kit (already installed) |
| react-dnd | More complex API, steeper learning curve | @dnd-kit (already installed) |
| anychart, recharts | Extra dependency | @mui/x-charts (already installed) |
| fuse.js, lunr.js | Overkill for simple search | Native Array.filter() |

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| @dnd-kit/core@6.3.1 | @dnd-kit/sortable@10.0.0 | Core must be >= 6.0.0 for sortable 10 |
| @dnd-kit/sortable@10.0.0 | React 19 | Requires React 18.2+ |
| @mui/x-charts@8.27.0 | @mui/material@7.3.8 | Must match MUI major version |
| @mui/material@7.3.8 | React 19 | MUI 7 supports React 19 |

## Sources

- dnd-kit GitHub — Kanban multi-column examples with useDroppable
- @mui/x-charts official docs — Chart integration patterns
- Current project package.json — Verified installed versions

---

*Stack research for: Applications Kanban UX Refresh*
*Researched: 2026-03-08*
