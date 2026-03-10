# Phase 68: Stats Dashboard - Research

**Researched:** 2026-03-09
**Domain:** React Dashboard UI, Metrics Display, Interview Analytics
**Confidence:** HIGH

## Summary

Phase 68 implements interview performance metrics on a new `/stats` page, combining with existing ApplicationStats to create a unified dashboard. The project already has all required libraries installed and established patterns from Phase 63's ApplicationStats component. Key decisions include using a new global GET /interviews endpoint, following the ApplicationStats card-based pattern, and displaying conversion rate as Passed / (Passed + Failed + Withdrawn).

**Primary recommendation:** Create a new /stats route with combined ApplicationStats + InterviewStats components. Use the existing ApplicationStats pattern exactly (MUI Card, Grid, icons, color-coded borders). Add a global GET /interviews endpoint in server/src/interviews/.

---

## User Constraints (from CONTEXT.md)

### Locked Decisions

- **Route:** New `/stats` page (not in ApplicationsPage)
- **Content:** Combined view showing both application stats and interview stats
- **Layout:** All metrics on single page, ApplicationStats at top, InterviewStats below
- **INSTATS-01:** Count of all interviews conducted
- **INSTATS-02:** Passed / (Passed + Failed + Withdrawn) as percentage
- **INSTATS-03:** Outcome breakdown: Pending (yellow), Passed (green), Failed (red), Withdrawn (gray)
- **Pending Handling:** Exclude PENDING from conversion denominator, show "N/A" when no completed interviews exist
- **API:** New global endpoint `GET /interviews` (not nested under applications)

### Claude's Discretion

- Exact response shape for GET /interviews endpoint
- Stat card layout and spacing
- Icon choices for each stat

### Deferred Ideas (OUT OF SCOPE)

- None — all discussion stayed within phase scope

---

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| INSTATS-01 | Total interviews conducted | New GET /interviews endpoint returns all user interviews |
| INSTATS-02 | Interview-to-offer conversion rate | Client-side calculation: Passed / (Passed + Failed + Withdrawn) |
| INSTATS-03 | Outcome breakdown by status | Count PENDING, PASSED, FAILED, WITHDRAWN from interviews array |

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | 19.2.0 | UI framework | Project baseline |
| TypeScript | ~5.9.3 | Type safety | Project baseline |
| @mui/material | 7.3.8 | UI components | Project standard |
| @mui/icons-material | 7.3.8 | Icons | Project standard |
| @reduxjs/toolkit | 2.11.2 | State management | Project standard |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| vitest | 4.0.18 | Unit testing | All component tests |
| @testing-library/react | 16.3.2 | Component testing | All React tests |

**Installation:**
No additional packages needed. All required libraries already installed.

---

## Architecture Patterns

### Recommended Project Structure

```
client/src/features/interviews/
├── components/
│   ├── InterviewStats.tsx      # NEW: Stats dashboard component
│   ├── __tests__/
│   │   └── InterviewStats.test.tsx  # NEW: Stats tests
├── types.ts                    # Existing: InterviewOutcome type
└── interviewsApi.ts            # Existing: Add getInterviews endpoint

server/src/interviews/
├── interviews.controller.ts    # MODIFY: Add global GET /interviews
├── interviews.service.ts       # MODIFY: Add findAllForUser method
└── dto/
    └── index.ts                # MODIFY: Export stats-optimized DTO
```

### Pattern 1: InterviewStats Component (Following ApplicationStats)

**What:** Card-based layout displaying interview metrics
**When to use:** When showing interview performance at a glance
**Example:**
```tsx
// Source: ApplicationStats.tsx pattern
import { Box, Card, CardContent, Typography } from '@mui/material';
import EventIcon from '@mui/icons-material/Event';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import PersonRemoveIcon from '@mui/icons-material/PersonRemove';

interface InterviewStatsProps {
  interviews: Interview[];
}

const OUTCOME_COLORS = {
  PENDING: '#ffc107',   // Yellow
  PASSED: '#4caf50',    // Green
  FAILED: '#f44336',    // Red
  WITHDRAWN: '#9e9e9e', // Gray
} as const;

export function InterviewStats({ interviews }: InterviewStatsProps) {
  const totalInterviews = interviews.length;

  const pendingCount = interviews.filter(i => i.outcome === 'PENDING').length;
  const passedCount = interviews.filter(i => i.outcome === 'PASSED').length;
  const failedCount = interviews.filter(i => i.outcome === 'FAILED').length;
  const withdrawnCount = interviews.filter(i => i.outcome === 'WITHDRAWN').length;

  // Conversion rate: Passed / (Passed + Failed + Withdrawn)
  const completedCount = passedCount + failedCount + withdrawnCount;
  const conversionRate = completedCount > 0
    ? Math.round((passedCount / completedCount) * 100)
    : null; // N/A when no completed interviews

  const stats = [
    { title: 'Total Interviews', value: totalInterviews, icon: <EventIcon />, color: '#2196f3' },
    { title: 'Conversion Rate', value: conversionRate !== null ? `${conversionRate}%` : 'N/A', icon: <CheckCircleIcon />, color: '#9c27b0' },
    { title: 'Pending', value: pendingCount, icon: <HourglassEmptyIcon />, color: OUTCOME_COLORS.PENDING },
    { title: 'Passed', value: passedCount, icon: <CheckCircleIcon />, color: OUTCOME_COLORS.PASSED },
    { title: 'Failed', value: failedCount, icon: <CancelIcon />, color: OUTCOME_COLORS.FAILED },
    { title: 'Withdrawn', value: withdrawnCount, icon: <PersonRemoveIcon />, color: OUTCOME_COLORS.WITHDRAWN },
  ];

  return (
    <Box sx={{ mb: 3, display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(6, 1fr)' }, gap: 2 }}>
      {stats.map((stat) => (
        <Card key={stat.title} sx={{ height: '100%', borderLeft: `4px solid ${stat.color}` }}>
          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>{stat.title}</Typography>
                <Typography variant="h5" component="div" fontWeight="bold">{stat.value}</Typography>
              </Box>
              <Box sx={{ color: stat.color }}>{stat.icon}</Box>
            </Box>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}
```

### Pattern 2: Global GET /interviews Endpoint

**What:** New NestJS controller endpoint returning all interviews for the authenticated user
**When to use:** When building stats that need aggregate interview data
**Example:**
```typescript
// Source: Based on existing interviews controller pattern
// In server/src/interviews/interviews.controller.ts, add new controller:

@Controller('interviews')
@UseGuards(JwtAuthGuard)
export class InterviewsController {
  constructor(private readonly interviewsService: InterviewsService) {}

  // NEW: Get all interviews for stats dashboard
  @Get()
  findAll(@Request() req) {
    return this interviewsService.findAllForUser(req.user.id);
  }
}

// In server/src/interviews/interviews.service.ts:
async findAllForUser(userId: string) {
  return this.prisma.interview.findMany({
    where: { application: { userId } },
    select: {
      id: true,
      type: true,
      outcome: true,
      scheduledDate: true,
    },
    orderBy: { scheduledDate: 'desc' },
  });
}
```

### Pattern 3: Stats Page with Combined Stats

**What:** New /stats page showing both ApplicationStats and InterviewStats
**When to use:** When displaying comprehensive job search metrics
**Example:**
```tsx
// Source: Based on ApplicationsPage pattern
import { ApplicationStats } from '@/features/applications/components/ApplicationStats';
import { InterviewStats } from '@/features/interviews/components/InterviewStats';
import { useGetInterviewsQuery } from '@/features/interviews/interviewsApi';

export function StatsPage() {
  const { data: applications = [] } = useGetApplicationsQuery();
  const { data: interviews = [] } = useGetInterviewsQuery();

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3 }}>Dashboard</Typography>

      <Typography variant="h6" sx={{ mb: 2 }}>Applications</Typography>
      <ApplicationStats applications={applications} />

      <Typography variant="h6" sx={{ mb: 2 }}>Interviews</Typography>
      <InterviewStats interviews={interviews} />
    </Box>
  );
}
```

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Grid layout | Custom CSS Grid | MUI Grid | Already in project, consistent |
| Card components | Custom cards | MUI Card | Already in project, consistent styling |
| Responsive layout | Media queries | MUI Grid breakpoints | Built-in responsive support |
| Icons | Custom SVGs | MUI Icons | Already installed, consistent look |
| Date formatting | Custom date utils | Already exists in codebase | Use InterviewCard's formatDate |

---

## Common Pitfalls

### Pitfall 1: Conversion Rate Shows NaN or Undefined
**What goes wrong:** NaN% or blank displayed when no completed interviews exist
**Why it happens:** Dividing by zero when only PENDING interviews exist
**How to avoid:** Check if completedCount > 0 before calculating; return null and display "N/A"
**Warning signs:** "NaN%" or broken UI with only pending interviews

### Pitfall 2: Interview Count Includes Deleted Applications
**What goes wrong:** Interview count includes interviews from deleted applications
**Why it happens:** Query doesn't properly filter by userId through application relationship
**How to verify:** Ensure GET /interviews filters by userId via application.userId
**Warning signs:** Interview counts don't match visible interviews in app details

### Pitfall 3: Outcome Displayed as null Instead of PENDING
**What goes wrong:** PENDING interviews show as blank instead of "Pending"
**Why it happens:** Server returns null for PENDING (mapped to undefined on write)
**How to avoid:** Use transformResponse in RTK Query to map null to 'PENDING' - same pattern as getInterviewsByApplication
**Warning signs:** Empty outcome badges on pending interviews

### Pitfall 4: Route Not Protected by Auth Guard
**What goes wrong:** /stats page accessible without authentication
**Why it happens:** Forgetting to add @UseGuards(JwtAuthGuard) to new controller
**How to avoid:** Copy guard pattern from existing interviews controller
**Warning signs:** Public access to private data

---

## Code Examples

### Outcome Colors (Verified from InterviewCard.tsx)
```typescript
// Source: InterviewCard.tsx lines 41-46
const OUTCOME_COLORS: Record<InterviewOutcome, "warning" | "success" | "error" | "default"> = {
  PENDING: "warning",    // Yellow in MUI theme
  PASSED: "success",      // Green in MUI theme
  FAILED: "error",       // Red in MUI theme
  WITHDRAWN: "default",  // Gray in MUI theme
};

// For hex colors in borderLeft:
const OUTCOME_HEX_COLORS = {
  PENDING: '#ffc107',   // Yellow
  PASSED: '#4caf50',    // Green
  FAILED: '#f44336',    // Red
  WITHDRAWN: '#9e9e9e', // Gray
} as const;
```

### RTK Query Endpoint for Interviews
```typescript
// Source: interviewsApi.ts pattern
// Add to client/src/features/interviews/interviewsApi.ts:

getInterviews: builder.query<Interview[], void>({
  query: () => '/interviews',
  providesTags: ['Interview'],
  transformResponse: (response: Interview[]) => {
    return response.map((interview) => ({
      ...interview,
      outcome: interview.outcome ?? 'PENDING',
    }));
  },
}),
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| No interview stats | InterviewStats component | Phase 68 | First interview metrics visibility |
| Stats only on Applications page | Separate /stats page | Phase 68 | Unified dashboard for all metrics |
| Interview counts in app detail only | Global /interviews endpoint | Phase 68 | Enables aggregate stats |

**Deprecated/outdated:**
- None - this is new functionality

---

## Open Questions

1. **Should InterviewStats be added to ApplicationsPage?**
   - What we know: CONTEXT.md specifies separate /stats page
   - What's unclear: Whether to also show on ApplicationsPage
   - Recommendation: Follow CONTEXT.md - separate /stats page only

2. **Should stats update in real-time?**
   - What we know: RTK Query caching with tag invalidation on mutation
   - What's unclear: Need for polling or websocket updates
   - Recommendation: Keep simple for now, rely on invalidation on create/update/delete

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | vitest 4.0.18 |
| Config file | client/vitest.config.ts |
| Quick run command | `npm run test:run` |
| Full suite command | `npm run test:run` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| INSTATS-01 | Total interviews count displayed | unit | `npm run test:run -- InterviewStats.test.tsx` | Need to create |
| INSTATS-02 | Conversion rate calculated correctly | unit | `npm run test:run -- InterviewStats.test.tsx` | Need to create |
| INSTATS-03 | Outcome breakdown displayed | unit | `npm run test:run -- InterviewStats.test.tsx` | Need to create |

### Sampling Rate
- **Per task commit:** `npm run test:run -- --run`
- **Per wave merge:** `npm run test:run`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `client/src/features/interviews/components/__tests__/InterviewStats.test.tsx` — covers INSTATS-01, INSTATS-02, INSTATS-03
- [ ] Server endpoint test: `server/src/interviews/__tests__/interviews.controller.spec.ts` — add test for GET /interviews
- None — existing test infrastructure (vitest, jest) covers all requirements

---

## Sources

### Primary (HIGH confidence)
- ApplicationStats.tsx - Exact component pattern to follow
- InterviewCard.tsx - OUTCOME_COLORS mapping
- interviewsApi.ts - RTK Query patterns
- interviews.controller.ts - NestJS controller patterns

### Secondary (MEDIUM confidence)
- Phase 63 Research - Stats dashboard patterns
- InterviewsService - findAllByApplication pattern for service method

### Tertiary (LOW confidence)
- None needed - requirements follow existing patterns exactly

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - all libraries already in project, no new deps needed
- Architecture: HIGH - follows existing patterns from Phase 63 exactly
- Pitfalls: HIGH - well-understood edge cases with clear solutions

**Research date:** 2026-03-09
**Valid until:** 2026-04-09 (30 days for stable feature)
