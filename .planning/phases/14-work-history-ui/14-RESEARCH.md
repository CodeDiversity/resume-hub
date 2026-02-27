# Phase 14: Work History UI - Research

**Researched:** 2026-02-27
**Domain:** React Frontend / Material UI CRUD Interface
**Confidence:** HIGH

## Summary

Phase 14 builds the frontend UI layer for work history management on top of Phase 13's CRUD APIs. The project uses React 19 with Material UI (MUI) 7, following a feature-based folder structure. The UI requires card-based list display with collapsible entries, modal dialogs for add/edit forms, and integration with the existing authentication system. Date overlap validation is handled server-side - the UI needs to display error messages from API responses.

**Primary recommendation:** Follow existing JobCard/JobForm patterns in the codebase - they match the requirements closely. Create a work-history feature folder with service, components, and page following established conventions.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Card-based layout with shadow and rounded corners
- Single column, full-width cards
- Entries ordered chronologically (most recent first)
- Cards collapsed by default, expandable for full details
- Company name and job title as primary info
- Dates in "Month Year" format (e.g., "Jan 2020 - Present")
- Location shown on each card
- Bullet points hidden in collapsed view, shown when expanded
- Empty state: Simple text message + single "Add Work History" button
- Modal dialog for add/edit forms

### Claude's Discretion
- Form validation approach (use existing patterns)
- How to handle "Present" end date (use checkbox)
- Bullet association UI (display only, link management in Phase 13)

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| WORK-01 | User can create work history entry with company name, job title, start date, end date (or "Present"), location | CreateWorkHistoryDto in server/dto, form follows JobForm pattern |
| WORK-02 | User can edit existing work history entries | Update endpoint exists at PATCH /work-history/:id |
| WORK-03 | User can delete work history entries | DELETE endpoint exists at /work-history/:id |
| WORK-04 | User can view list of all work history entries | GET /work-history returns array, sort chronologically in UI |
| WORK-05 | User sees validation error when dates overlap | API returns error message on 400, display in form |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | 19.2.0 | UI framework | Primary frontend framework |
| @mui/material | 7.3.8 | Component library | Pre-installed, matches existing patterns |
| @mui/icons-material | 7.3.8 | Icons | Pre-installed |
| react-router-dom | 7.13.0 | Routing | Pre-installed |
| @tanstack/react-query | 5.90.21 | Data fetching | Pre-installed, enables caching |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @emotion/react | 11.14.0 | CSS-in-JS | Required by MUI |
| @emotion/styled | 11.14.1 | Styled components | Required by MUI |
| vitest | 4.0.18 | Testing | Pre-installed |

**Installation:**
No new packages required - all dependencies already in client/package.json.

## Architecture Patterns

### Recommended Project Structure
```
client/src/
├── services/
│   └── workHistory.ts       # API service (new)
├── features/
│   └── work-history/
│       ├── components/
│       │   ├── WorkHistoryCard.tsx
│       │   ├── WorkHistoryForm.tsx
│       │   └── WorkHistoryList.tsx
│       └── WorkHistoryPage.tsx
└── pages/
    └── WorkHistoryPage.tsx  # Route handler (re-exports)
```

### Pattern 1: Feature Module (Following Jobs Pattern)
**What:** Each feature has its own folder under features/ with components and service
**When to use:** For distinct CRUD modules like jobs, bullets, work-history
**Example:**
- Source: `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/jobs/`
- Pattern: `services/jobs.ts` (API) + `components/JobCarddisplay.tsx` () + `components/JobForm.tsx` (edit) + `components/JobList.tsx` (container)

### Pattern 2: Modal Form Dialog (Following JobForm)
**What:** MUI Dialog with form fields, validation on blur, submit handling
**When to use:** For add/edit forms
**Example:**
- Source: `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/jobs/components/JobForm.tsx`
- Uses: Dialog, DialogTitle, DialogContent, DialogActions, TextField with validation

### Pattern 3: API Service Pattern (Following jobs.ts)
**What:** Separate service file with typed interfaces, CRUD functions, auth headers
**When to use:** For backend API integration
**Example:**
- Source: `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/services/jobs.ts`
- Functions: getJobs, getJob, createJob, updateJob, deleteJob

### Pattern 4: Collapsible Card (MUI Card + Collapse)
**What:** Card component with MUI Collapse for expandable details
**When to use:** For cards with hidden details
**Example:** MUI Collapse component with in prop for expansion state

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Date picker | Custom date picker | Native HTML date input | Already used in JobForm, no extra deps |
| Auth headers | Manual token handling | getAuthHeaders() pattern | Already in jobs.ts |
| Card styling | Custom CSS | MUI Card with sx prop | Already in JobCard |
| Error handling | Custom toast | SnackbarProvider | Already set up globally |

**Key insight:** The project already has all patterns needed - no new libraries or approaches required.

## Common Pitfalls

### Pitfall 1: Date Format Mismatch
**What goes wrong:** API expects ISO date string (2020-01-15), user sees MM/DD/YYYY
**Why it happens:** HTML date input returns YYYY-MM-DD, API expects ISO
**How to avoid:** Convert dates using toISOString().split('T')[0] before API call
**Warning signs:** 400 errors with "startDate" or "endDate" in message

### Pitfall 2: Not Handling Date Overlap Errors
**What goes wrong:** User gets cryptic 400 error when dates overlap
**Why it happens:** Server returns error message, UI doesn't display it
**How to avoid:** Catch API error, extract message, display in form helperText
**Warning signs:** No error shown but save fails

### Pitfall 3: End Date "Present" Handling
**What goes wrong:** Can't represent "Present" in date input
**Why it happens:** HTML date input requires actual date
**How to avoid:** Add "Currently working here" checkbox, send null endDate when checked
**Warning signs:** User can't indicate current job

### Pitfall 4: Not Sorting Chronologically
**What goes wrong:** Entries appear in creation order, not date order
**Why it happens:** API returns entries, UI doesn't sort
**How to avoid:** Sort by startDate descending in the list component
**Warning signs:** Most recent not first

### Pitfall 5: Bullet Display in Collapsed State
**What goes wrong:** All bullets shown regardless of collapse state
**Why it happens:** Not using conditional rendering with Collapse component
**How to avoid:** Put bullets in Collapse component with in={expanded}

## Code Examples

### API Service Pattern (workHistory.ts)
```typescript
// Source: client/src/services/jobs.ts (adapted for work-history)
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface WorkHistory {
  id: string;
  company: string;
  title: string;
  startDate: string;
  endDate?: string | null;
  location?: string;
  description?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateWorkHistoryDto {
  company: string;
  title: string;
  startDate: string;
  endDate?: string | null;
  location?: string;
  description?: string;
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function getWorkHistoryList(): Promise<WorkHistory[]> {
  const response = await fetch(`${API_BASE}/work-history`, {
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to fetch' }));
    throw new Error(error.message || 'Failed to fetch work history');
  }
  return response.json();
}

export async function createWorkHistory(data: CreateWorkHistoryDto): Promise<WorkHistory> {
  const response = await fetch(`${API_BASE}/work-history`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  // Handle date overlap error - API returns error message on 400
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to create' }));
    throw new Error(error.message || 'Failed to create work history');
  }
  return response.json();
}

export async function updateWorkHistory(id: string, data: Partial<CreateWorkHistoryDto>): Promise<WorkHistory> {
  const response = await fetch(`${API_BASE}/work-history/${id}`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to update' }));
    throw new Error(error.message || 'Failed to update work history');
  }
  return response.json();
}

export async function deleteWorkHistory(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/work-history/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to delete' }));
    throw new Error(error.message || 'Failed to delete work history');
  }
}
```

### Card Component with Collapse
```tsx
// Source: client/src/features/jobs/components/JobCard.tsx (adapted)
import { useState } from 'react';
import { Box, Typography, IconButton, Card, CardContent, CardActions, Collapse } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import type { WorkHistory } from '../../services/workHistory';

interface WorkHistoryCardProps {
  workHistory: WorkHistory;
  onEdit: (workHistory: WorkHistory) => void;
  onDelete: (id: string) => void;
}

export default function WorkHistoryCard({ workHistory, onEdit, onDelete }: WorkHistoryCardProps) {
  const [expanded, setExpanded] = useState(false);

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return 'Present';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });
  };

  const dateRange = () => {
    const start = formatDate(workHistory.startDate);
    const end = formatDate(workHistory.endDate);
    return `${start} - ${end}`;
  };

  return (
    <Card sx={{ mb: 2, boxShadow: 2, borderRadius: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {workHistory.title}
            </Typography>
            <Typography variant="body1" color="primary">
              {workHistory.company}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {dateRange()}
            </Typography>
            {workHistory.location && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                <LocationOnIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  {workHistory.location}
                </Typography>
              </Box>
            )}
          </Box>
          <IconButton onClick={() => setExpanded(!expanded)}>
            <ExpandMoreIcon sx={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: '0.3s' }} />
          </IconButton>
        </Box>
      </CardContent>

      <Collapse in={expanded}>
        <CardContent sx={{ pt: 0 }}>
          {workHistory.description && (
            <Typography variant="body2" sx={{ mt: 1 }}>
              {workHistory.description}
            </Typography>
          )}
          {/* Bullets would be rendered here when expanded */}
        </CardContent>
      </Collapse>

      <CardActions>
        <IconButton size="small" onClick={() => onEdit(workHistory)}>
          <EditIcon fontSize="small" />
        </IconButton>
        <IconButton size="small" onClick={() => onDelete(workHistory.id)} color="error">
          <DeleteIcon fontSize="small" />
        </IconButton>
      </CardActions>
    </Card>
  );
}
```

### Form with "Present" Checkbox
```tsx
// Source: client/src/features/jobs/components/JobForm.tsx (adapted)
import { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Box, FormControlLabel, Checkbox
} from '@mui/material';
import type { WorkHistory, CreateWorkHistoryDto } from '../../services/workHistory';

interface WorkHistoryFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateWorkHistoryDto) => Promise<void>;
  workHistory?: WorkHistory | null;
}

export default function WorkHistoryForm({ open, onClose, onSubmit, workHistory }: WorkHistoryFormProps) {
  const [company, setCompany] = useState('');
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isCurrent, setIsCurrent] = useState(false);
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    if (workHistory) {
      setCompany(workHistory.company);
      setTitle(workHistory.title);
      setStartDate(workHistory.startDate.split('T')[0]);
      setEndDate(workHistory.endDate ? workHistory.endDate.split('T')[0] : '');
      setIsCurrent(!workHistory.endDate);
      setLocation(workHistory.location || '');
      setDescription(workHistory.description || '');
    } else {
      // Reset form for new entry
      setCompany(''); setTitle(''); setStartDate(''); setEndDate('');
      setIsCurrent(false); setLocation(''); setDescription('');
    }
    setApiError('');
  }, [workHistory, open]);

  const handleSubmit = async () => {
    if (!company.trim() || !title.trim() || !startDate) return;

    setSubmitting(true);
    setApiError('');
    try {
      const data: CreateWorkHistoryDto = {
        company: company.trim(),
        title: title.trim(),
        startDate: new Date(startDate).toISOString(),
        endDate: isCurrent ? null : (endDate ? new Date(endDate).toISOString() : null),
        ...(location.trim() && { location: location.trim() }),
        ...(description.trim() && { description: description.trim() }),
      };
      await onSubmit(data);
      onClose();
    } catch (error) {
      // Display API error (includes date overlap message)
      setApiError(error instanceof Error ? error.message : 'Failed to save');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{workHistory ? 'Edit Work History' : 'Add Work History'}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField
            label="Job Title"
            fullWidth required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Senior Software Engineer"
          />
          <TextField
            label="Company"
            fullWidth required
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="e.g., Acme Corp"
          />
          <TextField
            label="Start Date"
            type="date"
            fullWidth required
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={isCurrent}
                onChange={(e) => setIsCurrent(e.target.checked)}
              />
            }
            label="Currently working here"
          />
          {!isCurrent && (
            <TextField
              label="End Date"
              type="date"
              fullWidth
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          )}
          <TextField
            label="Location"
            fullWidth
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g., San Francisco, CA"
          />
          <TextField
            label="Description"
            multiline
            rows={4}
            fullWidth
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          {apiError && (
            <Typography color="error" variant="body2">
              {apiError}
            </Typography>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!company.trim() || !title.trim() || !startDate || submitting}
        >
          {submitting ? 'Saving...' : workHistory ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
```

### Empty State
```tsx
// Simple empty state as per user decision
<Box sx={{ textAlign: 'center', py: 4 }}>
  <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
    No work history yet
  </Typography>
  <Button variant="contained" onClick={handleAdd}>
    Add Work History
  </Button>
</Box>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Custom date picker library | Native HTML date input | Pre-existing | No extra dependencies |
| Local state management | TanStack Query pattern | Pre-existing | Available but jobs uses local state |
| In-component styling | MUI sx prop | Pre-existing | Consistent styling |

**Deprecated/outdated:**
- None - current patterns are up to date

## Open Questions

1. **TanStack Query vs Local State**
   - What we know: jobs.ts uses local state (useState), TanStack Query is installed but not used for jobs
   - What's unclear: Should work-history use TanStack Query or follow existing jobs pattern?
   - Recommendation: Follow existing jobs pattern (local state) for consistency

2. **Routing Structure**
   - What we know: Jobs has /jobs and /jobs/:id routes, WorkHistory likely needs /work-history
   - What's unclear: Should there be a detail view or just list/edit?
   - Recommendation: /work-history route with list, modal for edit (simpler, matches user preference for modal)

## Sources

### Primary (HIGH confidence)
- `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/jobs/components/JobCard.tsx` - Card pattern
- `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/jobs/components/JobForm.tsx` - Form pattern
- `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/services/jobs.ts` - Service pattern
- `/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/work-history/work-history.controller.ts` - API endpoints
- `/Users/michaelrobert/Documents/GitHub/resume-hub/server/prisma/schema.prisma` - Data model

### Secondary (MEDIUM confidence)
- MUI v7 documentation - Component APIs

### Tertiary (LOW confidence)
- N/A - All patterns verified in existing codebase

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All packages pre-installed, verified in package.json
- Architecture: HIGH - Patterns directly from existing codebase
- Pitfalls: HIGH - Based on existing code patterns and server API behavior

**Research date:** 2026-02-27
**Valid until:** 30 days (stable stack)
