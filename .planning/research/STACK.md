# Stack Research: Dashboard Improvements & Resume Management (v3.5)

**Domain:** Dashboard with Metrics/Charts + Resume CRUD
**Researched:** 2026-03-10
**Confidence:** HIGH

## Recommendation Summary

No new stack additions are required. The existing technology stack already contains all necessary libraries:
- **Dashboard Charts:** MUI X Charts 8.27.0 is already installed (unused)
- **Resume CRUD:** resumesApi.ts with full RTK Query integration exists

## Current Stack Status

| Technology | Current Version | Status |
|------------|------------------|--------|
| React | 19.2.0 | Current |
| MUI | 7.3.8 | Current |
| MUI X Charts | 8.27.0 | INSTALLED but not utilized |
| MUI X Date Pickers | 8.27.2 | Installed |
| Redux Toolkit | 2.11.2 | Current |
| RTK Query | built-in | Current |
| React Router | 7.13.0 | Current |
| dayjs | 1.11.19 | Current |
| @dnd-kit | 10.0.0 | Installed |
| @react-pdf/renderer | 4.3.2 | Installed |

## Required Changes

**None.** All needed technologies are already in the stack.

### 1. Dashboard Charts - Already Available

MUI X Charts is already installed but not yet utilized. It provides all chart types needed:

| Chart Type | Use Case | Available |
|------------|----------|-----------|
| PieChart | Stage distribution (applications by status) | YES |
| BarChart | Metrics comparison (e.g., weekly applications) | YES |
| LineChart | Trends over time | YES |

**Why MUI X Charts:**
- Already installed (v8.27.0)
- Matches existing MUI theming automatically
- Native React 19 support
- No additional dependencies needed

### 2. Resume CRUD - Already Complete

The backend API and RTK Query integration already exist in `resumesApi.ts`:

| API Endpoint | Hook | Status |
|--------------|------|--------|
| GET /resumes | useGetResumesQuery | Ready |
| GET /resumes/:id | useGetResumeQuery | Ready |
| POST /resumes | useCreateResumeMutation | Ready |
| PUT /resumes/:id | useUpdateResumeMutation | Ready |
| DELETE /resumes/:id | useDeleteResumeMutation | Ready |
| PATCH /resumes/:id/public | useTogglePublicVisibilityMutation | Ready |

**Existing MUI components to use:**
- Card, Grid, Table - for resume list display
- Dialog, Drawer - for edit/create forms
- IconButton, Button - for actions
- Typography - for content

## Recommended Stack

### Core Technologies (No Changes Needed)

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| React | 19.2.0 | UI Framework | Already current |
| MUI | 7.3.8 | Component Library | Already in use |
| MUI X Charts | 8.27.0 | Dashboard visualizations | Already installed |
| Redux Toolkit | 2.11.2 | Client state | Already handles all state |
| RTK Query | built-in | Server state/caching | Already handles API |

### Libraries Already Available

| Library | Purpose | Status |
|---------|---------|--------|
| @mui/x-charts | Charts for dashboard | INSTALLED |
| @mui/material | Cards, Grid, Dialog, Forms | Already in use |
| @mui/icons-material | Icons for actions | Already in use |
| resumesApi.ts | Resume CRUD hooks | Already implemented |

## Installation

**No new packages needed.** All required dependencies are already in package.json.

To start using charts, import directly:
```typescript
import { PieChart, BarChart, LineChart } from '@mui/x-charts';
```

## Integration Points

### Adding Charts to Dashboard

```typescript
// Example: Adding a PieChart for application stages
import { PieChart } from '@mui/x-charts/PieChart';
import { Box, Paper, Typography } from '@mui/material';

// Data preparation from applications
const stageData = applications.reduce((acc, app) => {
  acc[app.stage] = (acc[app.stage] || 0) + 1;
  return acc;
}, {} as Record<string, number>);

// Convert to MUI X Charts format
const pieData = Object.entries(stageData).map(([key, value], index) => ({
  id: index,
  value,
  label: key,
}));

// Component usage
<Paper sx={{ p: 2 }}>
  <Typography variant="h6">Applications by Stage</Typography>
  <PieChart
    series={[{ data: pieData }]}
    width={400}
    height={200}
  />
</Paper>
```

### Resume CRUD on Dashboard

```typescript
// Use existing hooks from resumesApi.ts
import {
  useGetResumesQuery,
  useDeleteResumeMutation,
  useUpdateResumeMutation,
  useTogglePublicVisibilityMutation,
} from '@/features/resumes/resumesApi';

function ResumeDashboard() {
  const { data: resumes = [], isLoading } = useGetResumesQuery();
  const [deleteResume] = useDeleteResumeMutation();
  const [updateResume] = useUpdateResumeMutation();

  // Render resume cards/table using MUI components
}
```

### Current Dashboard Pattern to Extend

Existing pattern in `ApplicationStats.tsx` and `InterviewStats.tsx`:

```typescript
// Metric cards - already working
<Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2 }}>
  <Card><CardContent>...</CardContent></Card>
</Box>

// Add charts alongside:
<Box sx={{ display: 'flex', gap: 2 }}>
  <Paper sx={{ p: 2 }}>{/* Metric cards */}</Paper>
  <Paper sx={{ p: 2 }}>{/* PieChart */}</Paper>
</Box>
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|------------------------|
| MUI X Charts | Chart.js | If MUI removed from stack |
| MUI X Charts | Recharts | If more animation control needed |
| Existing MUI | react-table | Only if complex table features needed |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Chart.js | Redundant - MUI X Charts already installed | MUI X Charts |
| Recharts | Redundant - MUI X Charts already installed | MUI X Charts |
| react-chartjs-2 | Redundant - MUI X Charts already installed | MUI X Charts |
| react-table | MUI DataGrid or manual Grid sufficient | MUI Grid + Card |
| @tanstack/react-query | Already using RTK Query | RTK Query (existing) |
| Any new charting library | Unnecessary dependency bloat | MUI X Charts |

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| @mui/x-charts@8.27.0 | @mui/material@^7.3.8 | Version 8 = MUI 7 compatible |
| @mui/x-charts@8.27.0 | React 19.2.0 | Full React 19 support |
| Redux Toolkit 2.11.2 | React 19 | Tested and working |
| resumesApi.ts | Redux store | Already integrated |

## Sources

- client/package.json — verified existing dependencies
- client/src/features/resumes/resumesApi.ts — verified existing CRUD API
- client/src/features/applications/components/ApplicationStats.tsx — verified existing metric card pattern
- client/src/pages/StatsPage.tsx — verified current dashboard structure
- MUI X Charts official documentation — verified chart types available

---

*Stack research for: Resume Hub v3.5 Dashboard Improvements & Resume Management*
*Researched: 2026-03-10*
