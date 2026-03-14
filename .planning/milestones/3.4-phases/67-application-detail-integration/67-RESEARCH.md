# Phase 67: Application Detail Integration - Research

**Researched:** 2026-03-09
**Domain:** Frontend integration - displaying interview indicators on application cards
**Confidence:** HIGH

## Summary

Phase 67 implements interview count indicators on application cards (Kanban and List views) and integrates the existing InterviewModal to show interview lists. The key components (InterviewCard, InterviewModal, InterviewForm) already exist from Phase 66. This phase requires:

1. Adding interview count badges to ApplicationCard (Kanban) and ApplicationList rows
2. Updating InterviewModal to show "Job Title at Company" header and list of interviews above form
3. Handling empty states appropriately

**Primary recommendation:** Reuse existing InterviewCard component for displaying interview list in modal. Add count badge to ApplicationCard that triggers InterviewModal on click. Fetch interviews using existing `useGetInterviewsByApplicationQuery` hook.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Badge style: Count badge (circular, shows number like "3")
- Badge position: Top-right corner of application card
- Badge click: Opens InterviewModal
- Zero handling: Hide badge when count is 0
- Display format: Stacked cards (reuses InterviewCard from Phase 66)
- Sort order: Newest first (matches Phase 65 API default)
- Long lists: Scroll container within modal
- Container: InterviewModal (built in Phase 66)
- Layout: List above the form
- Modal header: Job title + company (e.g., "Interviews for Senior Engineer at Acme")
- Empty state: "No interviews scheduled yet" + Add Interview button

### Claude's Discretion
- Reuse existing InterviewCard component from Phase 66
- Keep modal pattern consistent with ApplicationForm
- Badge should be visible but not prominent until user hovers

### Deferred Ideas (OUT OF SCOPE)
- Application detail page (separate route) - future phase
- Stats dashboard showing interview success rates - Phase 68
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| IND-01 | Application card shows interview count (e.g., "2 rounds") when in Interview stage | Use existing `useGetInterviewsByApplicationQuery` with `selectFromResult` for count. Add badge to both ApplicationKanban and ApplicationList. |
| IND-02 | Outcome badges display on interview rounds (Pending: yellow, Passed: green, Failed: red) | Already implemented in InterviewCard.tsx via `OUTCOME_COLORS` mapping. |
| IND-03 | Visual distinction between interview types (icon or label) | Already implemented in InterviewCard.tsx via `INTERVIEW_TYPE_ICONS` and `INTERVIEW_TYPE_LABELS`. |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | 18.x | UI framework | Project baseline |
| TypeScript | 5.x | Type safety | Project baseline |
| MUI (Material-UI) | ^5.x | Component library | Existing project convention |
| RTK Query | ^2.x | API data fetching | Already used for interviewsApi |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @dnd-kit/core | ^6.x | Drag and drop | Existing Kanban implementation |
| @dnd-kit/sortable | ^6.x | Sortable lists | Existing Kanban implementation |

### APIs Used
| Endpoint | Method | Purpose |
|----------|--------|---------|
| /applications/:id/interviews | GET | Fetch interviews for application |

**Installation:**
No new packages required - all dependencies already present.

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/applications/components/
├── ApplicationKanban.tsx    # Already exists - add interview count badge
├── ApplicationList.tsx      # Already exists - add interview count column
├── InterviewCard.tsx       # Already exists (in interviews feature)
└── __tests__/
    └── ApplicationKanban.test.tsx  # Add tests for badge

client/src/features/interviews/components/
├── InterviewModal.tsx       # Already exists - update header + add list
├── InterviewCard.tsx       # Already exists - reuse for list
├── InterviewList.tsx       # Already exists
└── InterviewForm.tsx        # Already exists
```

### Pattern 1: Interview Count Badge on ApplicationCard
**What:** Circular badge showing interview count, positioned top-right of card
**When to use:** Applications in INTERVIEW stage
**Example:**
```typescript
// In ApplicationCard within ApplicationKanban.tsx
import { useGetInterviewsByApplicationQuery } from '@/features/interviews/interviewsApi';
import { Badge } from '@mui/material';

// Fetch interview count - use skip to avoid queries when not in INTERVIEW stage
const { data: interviews = [] } = useGetInterviewsByApplicationQuery(application.id, {
  skip: application.stage !== 'INTERVIEW',
});

// Only show badge for INTERVIEW stage with interviews
{application.stage === 'INTERVIEW' && interviews.length > 0 && (
  <Badge
    badgeContent={interviews.length}
    color="primary"
    sx={{
      position: 'absolute',
      top: 8,
      right: 8,
    }}
    onClick={(e) => {
      e.stopPropagation();
      onAddInterview(application.id);
    }}
  />
)}
```

### Pattern 2: InterviewModal with Header and List
**What:** Modal showing "Job Title at Company" header, stacked InterviewCards, then form
**When to use:** When user clicks interview count badge
**Example:**
```typescript
// In InterviewModal - update header to show application info
<DialogTitle>
  Interviews for {jobTitle} at {companyName}
</DialogTitle>

// List above form (already implemented in InterviewList)
// Empty state:
{interviews.length === 0 ? (
  <Box sx={{ textAlign: 'center', py: 4 }}>
    <Typography variant="body2" color="text.secondary">
      No interviews scheduled yet
    </Typography>
    <Button variant="contained" startIcon={<AddIcon />} onClick={handleAddNew}>
      Add Interview
    </Button>
  </Box>
) : (
  <InterviewList interviews={interviews} onEdit={handleEdit} onAddNew={handleAddNew} />
)}
```

### Pattern 3: ApplicationList with Interview Column
**What:** Table column showing interview count for INTERVIEW stage applications
**When to use:** List view of applications
**Example:**
```typescript
// In ApplicationList.tsx
const { data: interviews = [] } = useGetInterviewsByApplicationQuery(application.id, {
  skip: application.stage !== 'INTERVIEW',
});

// In table cell:
<TableCell>
  {application.stage === 'INTERVIEW' ? (
    interviews.length > 0 ? (
      <Chip
        label={`${interviews.length} round${interviews.length > 1 ? 's' : ''}`}
        size="small"
        onClick={() => { setSelectedAppId(application.id); setInterviewModalOpen(true); }}
        clickable
      />
    ) : (
      <IconButton size="small" onClick={() => { setSelectedAppId(application.id); setInterviewModalOpen(true); }}>
        <EventIcon />
      </IconButton>
    )
  ) : null}
</TableCell>
```

### Anti-Patterns to Avoid
- **Fetching interviews on every card render:** Use `skip` option when stage !== 'INTERVIEW'
- **Not stopping propagation on badge click:** Badge onClick must call `e.stopPropagation()` to prevent card onClick
- **Creating new InterviewCard variant:** Reuse existing component from Phase 66
- **Not handling empty state:** Show "No interviews scheduled yet" message with Add button

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Interview count fetching | Custom fetch logic | `useGetInterviewsByApplicationQuery` | Already handles loading, error, caching |
| Count badge | Custom badge component | MUI `Badge` component | Accessible, customizable, tested |
| Interview list display | Custom list component | Reuse `InterviewCard` | Already implemented with icons, outcomes |
| Modal structure | New modal | Update existing `InterviewModal` | Consistent with existing patterns |

## Common Pitfalls

### Pitfall 1: N+1 Query Problem
**What goes wrong:** Fetching interviews individually for each application causes excessive API calls
**Why it happens:** Each card triggers a separate query
**How to avoid:** Use `selectFromResult` to extract only count, use `skip` to prevent queries for non-INTERVIEW apps
**Warning signs:** Many GET /applications/:id/interviews calls in network tab

### Pitfall 2: Click Propagation
**What goes wrong:** Clicking badge also triggers card edit
**Why it happens:** Badge is inside CardContent click handler
**How to avoid:** `e.stopPropagation()` in badge onClick
**Warning signs:** Modal opens then immediately closes, or edit form appears

### Pitfall 3: Missing Application Context in Modal
**What goes wrong:** Modal doesn't show which application's interviews
**Why it happens:** InterviewModal doesn't receive job title/company
**How to avoid:** Pass application job title and company as props to InterviewModal

### Pitfall 4: Cache Invalidation
**What goes wrong:** Interview count doesn't update after adding new interview
**Why it happens:** Cache not invalidated after create
**How to avoid:** `invalidatesTags: ['Interview']` already set in interviewsApi

## Code Examples

### Example 1: Optimized Interview Count Hook
```typescript
// Source: Based on existing interviewsApi pattern
import { useGetInterviewsByApplicationQuery, useLazyGetInterviewsByApplicationQuery } from '@/features/interviews/interviewsApi';

// For badge - get count only
const { data: interviews = [], isLoading } = useGetInterviewsByApplicationQuery(applicationId, {
  skip: !applicationId || stage !== 'INTERVIEW',
  selectFromResult: (result) => ({
    ...result,
    data: result.data ?? [],
  }),
});

const interviewCount = interviews.length;
```

### Example 2: ApplicationCard with Interview Badge
```typescript
// Add to existing ApplicationCard in ApplicationKanban.tsx
import Badge from '@mui/material/Badge';
import EventIcon from '@mui/icons-material/Event';

<Card sx={{ position: 'relative', ...otherProps }}>
  {/* Existing card content */}

  {/* Interview badge - only for INTERVIEW stage */}
  {application.stage === 'INTERVIEW' && interviewCount > 0 && (
    <Badge
      badgeContent={interviewCount}
      color="primary"
      sx={{
        position: 'absolute',
        top: 8,
        right: 8,
        cursor: 'pointer',
        '&:hover': { opacity: 0.8 },
      }}
      onClick={(e: React.MouseEvent) => {
        e.stopPropagation(); // Critical: prevent card click
        onAddInterview(application.id);
      }}
    >
      <Box sx={{ width: 1, height: 1 }} /> {/* Invisible click target */}
    </Badge>
  )}

  {/* Keep existing Add Interview button */}
  {application.stage === 'INTERVIEW' && interviewCount === 0 && (
    <Button startIcon={<EventIcon />} onClick={(e) => { e.stopPropagation(); onAddInterview(application.id); }}>
      Add Interview
    </Button>
  )}
</Card>
```

### Example 3: Updated InterviewModal Header
```typescript
// Update InterviewModal to accept and display application info
interface InterviewModalProps {
  open: boolean;
  onClose: () => void;
  applicationId: string;
  applicationJobTitle?: string;  // NEW
  applicationCompany?: string;   // NEW
  applicationStage: string;
}

// In render:
<DialogTitle>
  {applicationJobTitle && applicationCompany
    ? `Interviews for ${applicationJobTitle} at ${applicationCompany}`
    : 'Interviews'}
</DialogTitle>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| No interview tracking | Phase 65: Database & API | Phase 65 | Interview data model exists |
| Manual interview entry only | Phase 66: InterviewCard & Modal | Phase 66 | UI components exist |
| Add Interview button | Phase 67: Count badge + list view | Current phase | Better UX, visibility |
| No stats | Phase 68: Stats dashboard | Future | Success rate tracking |

**Deprecated/outdated:**
- None relevant to this phase.

## Open Questions

1. **Should badge show for all stages or only INTERVIEW?**
   - What we know: CONTEXT.md specifies INTERVIEW stage, but requirement IND-01 says "when in Interview stage"
   - Recommendation: Follow CONTEXT.md - show only for INTERVIEW stage

2. **How to handle ApplicationList interview count fetching efficiently?**
   - What we know: Each row would trigger separate query
   - What's unclear: Performance with many applications
   - Recommendation: Use lazy query or memoization, or consider fetching all interviews for user's apps once

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest + React Testing Library |
| Config file | client/vitest.config.ts |
| Quick run command | `cd client && npm run test:ci` |
| Full suite command | `cd client && npm run test:ci` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| IND-01 | Application card shows interview count badge | unit | `npm run test:ci -- --run ApplicationKanban` | ✅ Existing test |
| IND-01 | ApplicationList shows interview count | unit | `npm run test:ci -- --run ApplicationList` | ❌ New test needed |
| IND-02 | Outcome badges display on interview rounds | unit | Already tested in existing components | ✅ |
| IND-03 | Interview type icons display | unit | Already tested in existing components | ✅ |

### Sampling Rate
- **Per task commit:** `cd client && npm run test:ci -- --run`
- **Per wave merge:** Full suite
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `client/src/features/applications/components/__tests__/ApplicationList.test.tsx` - covers IND-01 for list view
- [ ] Update existing ApplicationKanban.test.tsx to test interview badge

## Sources

### Primary (HIGH confidence)
- Existing InterviewCard.tsx - shows round number, type icon, interviewer, date, outcome badge
- Existing InterviewModal.tsx - modal structure with form
- Existing ApplicationKanban.tsx - ApplicationCard implementation
- Existing ApplicationList.tsx - table row implementation
- interviewsApi.ts - RTK Query hooks for interviews

### Secondary (MEDIUM confidence)
- MUI Badge component documentation - standard approach for count badges

### Tertiary (LOW confidence)
- None required

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - uses existing components and APIs
- Architecture: HIGH - follows established patterns in codebase
- Pitfalls: HIGH - based on existing implementation knowledge

**Research date:** 2026-03-09
**Valid until:** 30 days (stable implementation pattern)
