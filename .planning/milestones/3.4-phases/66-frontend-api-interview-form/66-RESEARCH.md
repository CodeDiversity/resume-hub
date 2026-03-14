# Phase 66: Frontend API & Interview Form - Research

**Researched:** 2026-03-09
**Domain:** React/TypeScript Frontend with RTK Query and MUI v7
**Confidence:** HIGH

## Summary

Phase 66 builds the frontend for creating and editing interview rounds. The backend API already exists from Phase 65 at nested routes `/applications/:applicationId/interviews`. This phase requires creating a new RTK Query API slice for interviews, building a modal form component following the existing ApplicationForm pattern, and displaying interview cards within the modal. MUI DateTimePicker needs to be installed for date/time selection.

**Primary recommendation:** Follow the established ApplicationForm and applicationsApi patterns exactly. Create a new interviewsApi slice, an InterviewForm component in a new interviews feature folder, and integrate the modal into ApplicationsPage for applications in the INTERVIEW stage.

## User Constraints (from CONTEXT.md)

### Locked Decisions
- Modal dialog - same pattern as ApplicationForm in ApplicationsPage
- Opens when user clicks "Add Interview" button on application in Interview stage
- Modal shows interview card list + add/edit form
- Card list - Each interview is a card showing: round number, type (icon + label), interviewer, date, outcome badge
- Cards stacked vertically, scrollable if many
- MUI DateTimePicker - Calendar popup with time selection
- Interview type dropdown enum: PHONE, VIDEO, ONSITE, TECHNICAL, BEHAVIORAL, PANEL
- Interviewer name text input (required)
- Interviewer email text input (optional)
- Scheduled date/time MUI DateTimePicker (required)
- Notes textarea (optional)
- Outcome dropdown enum: PENDING, PASSED, FAILED, WITHDRAWN (shown when editing)
- "Add Interview" button visible on application cards in Interview stage
- Optimistic update on save

### Claude's Discretion
- None - all specifics are locked

### Deferred Ideas (OUT OF SCOPE)
- Application detail page (Phase 67) - separate route for full application view
- Interview indicators on application cards (Phase 67) - show count, outcome badges

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| INTCRUD-04 | User can view all interview rounds in a timeline/list view on application detail | Modal displays card list of interviews fetched via interviewsApi |
| INTCRUD-02 | User can edit an existing interview round (type, interviewer, date, notes, outcome) | InterviewForm supports both create and edit modes |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @mui/material | 7.3.8 | UI components, Dialog, TextField, Select | Already used in project |
| @mui/x-date-pickers | NOT INSTALLED | DateTimePicker for scheduled date | Required per CONTEXT.md, needs installation |
| @reduxjs/toolkit | (existing) | RTK Query for API calls | Already used for all API slices |
| react-redux | (existing) | React bindings for Redux | Already used |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @mui/icons-material | 7.3.8 | Icons for interview types | Icons per interview type (Phone, Video, etc.) |
| dayjs | (implicit via MUI) | Date handling | Required for DateTimePicker |

**Installation:**
```bash
cd client && npm install @mui/x-date-pickers dayjs
```

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| @mui/x-date-pickers | Native input type="datetime-local" | MUI DateTimePicker provides better UX and consistency with project design system |

## Architecture Patterns

### Recommended Project Structure
```
client/src/
├── features/
│   └── interviews/
│       ├── interviewsApi.ts       # RTK Query slice for interviews
│       ├── types.ts               # Interview types (Interview, CreateInterviewDto, etc.)
│       ├── components/
│       │   ├── InterviewForm.tsx # Modal form for add/edit
│       │   ├── InterviewCard.tsx  # Card component for each interview
│       │   └── InterviewList.tsx  # List of InterviewCards
│       └── hooks/
│           └── useInterviews.ts   # Custom hooks if needed
```

### Pattern 1: RTK Query API Slice
**What:** Standard RTK Query pattern following applicationsApi.ts
**When to use:** Creating CRUD endpoints for interviews
**Example:**
```typescript
// Source: client/src/features/applications/applicationsApi.ts
import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '@/services/rtk';

export const interviewsApi = createApi({
  reducerPath: 'interviewsApi',
  baseQuery,
  tagTypes: ['Interview'],
  endpoints: (builder) => ({
    getInterviewsByApplication: builder.query<Interview[], string>({
      query: (applicationId) => `/applications/${applicationId}/interviews`,
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Interview' as const, id })), 'Interview']
          : ['Interview'],
    }),
    createInterview: builder.mutation<Interview, { applicationId: string; data: CreateInterviewDto }>({
      query: ({ applicationId, data }) => ({
        url: `/applications/${applicationId}/interviews`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Interview'],
    }),
    updateInterview: builder.mutation<Interview, { id: string; applicationId: string; data: UpdateInterviewDto }>({
      query: ({ id, applicationId, data }) => ({
        url: `/applications/${applicationId}/interviews/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_, __, { id }) => [{ type: 'Interview' as const, id }, 'Interview'],
    }),
    deleteInterview: builder.mutation<void, { id: string; applicationId: string }>({
      query: ({ id, applicationId }) => ({
        url: `/applications/${applicationId}/interviews/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Interview'],
    }),
  }),
});

export const {
  useGetInterviewsByApplicationQuery,
  useCreateInterviewMutation,
  useUpdateInterviewMutation,
  useDeleteInterviewMutation,
} = interviewsApi;
```

### Pattern 2: Modal Form with Key Pattern
**What:** Using a key on the dialog component to force re-render when editing different items
**When to use:** When form needs to reset between different edit targets
**Example:**
```typescript
// Source: client/src/features/applications/components/ApplicationForm.tsx (adapted)
interface InterviewFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateInterviewDto | UpdateInterviewDto) => void;
  interview?: Interview; // undefined for create, defined for edit
}

function InterviewForm({ open, onClose, onSubmit, interview }: InterviewFormProps) {
  if (!open) return null;

  // Key forces re-mount when interview changes
  return <InterviewFormDialog key={interview?.id ?? 'new'} onClose={onClose} onSubmit={onSubmit} interview={interview} />;
}
```

### Pattern 3: Form Validation
**What:** Manual validation with error state object
**When to use:** Simple form validation like in ApplicationForm
**Example:**
```typescript
// Source: client/src/features/applications/components/ApplicationForm.tsx
const validate = (): boolean => {
  const newErrors: typeof errors = {};
  if (!interviewerName.trim()) {
    newErrors.interviewerName = "Interviewer name is required";
  }
  if (!scheduledDate) {
    newErrors.scheduledDate = "Scheduled date is required";
  }
  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};
```

### Anti-Patterns to Avoid
- **Creating new API infrastructure:** Use existing RTK Query pattern and baseQuery from rtk.ts
- **Skipping the key pattern:** Without it, form state can leak between edit sessions
- **Not invalidating cache:** RTK Query cache invalidation is critical for optimistic updates

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| API communication | Custom fetch hooks | RTK Query | Already established pattern, handles caching, loading states |
| Date/time picker | Native input | MUI DateTimePicker | Consistent with MUI design system per CONTEXT.md |
| Snackbar notifications | Custom toast system | uiSlice showSnackbar | Already integrated, handles success/error |

## Common Pitfalls

### Pitfall 1: Missing DateTimePicker Package
**What goes wrong:** DateTimePicker component not available
**Why it happens:** @mui/x-date-pickers is not in package.json
**How to avoid:** Install @mui/x-date-pickers and dayjs before implementation
**Warning signs:** Import errors for DateTimePicker

### Pitfall 2: Interview Outcome = null for PENDING
**What goes wrong:** Backend stores null for pending, but frontend expects PENDING enum
**Why it happens:** InterviewOutcome enum in Prisma schema doesn't include PENDING - it's represented as null
**How to avoid:** Map null to 'PENDING' on read, map 'PENDING' to undefined/null on write
**Warning signs:** Outcome shows as empty/null instead of PENDING in UI

### Pitfall 3: Missing Round Number in Form
**What goes wrong:** User expects to set round number manually
**Why it happens:** Backend auto-increments roundNumber (INTCRUD-05 already complete)
**How to avoid:** Display round number read-only in edit mode, don't include in form
**Warning signs:** Form includes roundNumber field

### Pitfall 4: Not Invalidating Cache After Optimistic Update
**What goes wrong:** UI doesn't reflect changes immediately
**Why it happens:** Missing invalidatesTags in RTK Query mutations
**How to avoid:** Add proper invalidatesTags to create/update/delete mutations (already in pattern)

### Pitfall 5: Application Stage Check Missing
**What goes wrong:** "Add Interview" button shows for all applications
**Why it happens:** Not filtering by INTERVIEW stage
**How to avoid:** Only show button when application.stage === 'INTERVIEW'

## Code Examples

### Server API Endpoints (Already Exist)
```typescript
// Source: server/src/interviews/interviews.controller.ts
@Controller('applications/:applicationId/interviews')
@UseGuards(JwtAuthGuard)
export class InterviewsController {
  @Post() create(...)
  @Get() findAll(...)
  @Get(':id') findOne(...)
  @Patch(':id') update(...)
  @Delete(':id') remove(...)
}
```

### Interview Types from Server
```typescript
// Source: server/prisma/schema.prisma
enum InterviewType {
  PHONE
  VIDEO
  ONSITE
  TECHNICAL
  BEHAVIORAL
  PANEL
}

enum InterviewOutcome {
  PASSED
  FAILED
  WITHDRAWN
}
// Note: PENDING = null in database
```

### Interview Card Display
```typescript
// Similar pattern from ApplicationKanban.tsx adapted for interviews
<Card sx={{ mb: 1 }}>
  <CardContent>
    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
      <Box>
        <Typography variant="subtitle2">Round {interview.roundNumber}</Typography>
        <Typography variant="body2">{interview.type}</Typography>
        <Typography variant="caption">{interview.interviewer}</Typography>
      </Box>
      <Chip
        label={interview.outcome ?? 'PENDING'}
        color={getOutcomeColor(interview.outcome)}
      />
    </Box>
  </CardContent>
</Card>
```

### Outcome Badge Colors
```typescript
const getOutcomeColor = (outcome: string | null): ChipProps['color'] => {
  switch (outcome) {
    case 'PASSED': return 'success';
    case 'FAILED': return 'error';
    case 'WITHDRAWN': return 'default';
    case null:
    case 'PENDING': return 'warning';
    default: return 'default';
  }
};
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|-------------------|--------------|--------|
| No interviews feature | New interviews feature with CRUD | Phase 65/66 | Enables tracking interview rounds per application |
| Manual date entry | MUI DateTimePicker | Phase 66 | Better UX with calendar popup |

**Deprecated/outdated:**
- None relevant to this phase

## Open Questions

1. **Where exactly should "Add Interview" button appear?**
   - What we know: CONTEXT.md says "Add Interview" button on application cards in Interview stage
   - What's unclear: Should it be in ApplicationKanban, ApplicationList, or both?
   - Recommendation: Add to both views, only show when stage === 'INTERVIEW'

2. **Should interview cards be editable inline or via modal?**
   - What we know: CONTEXT.md says modal with card list + add/edit form
   - What's unclear: Can user click card to edit, or need explicit edit button?
   - Recommendation: Add small edit icon button on each card, click opens form in edit mode

3. **How to handle round number display in add mode?**
   - What we know: Backend auto-assigns, roundNumber not in CreateInterviewDto
   - What's unclear: Should user see "Round X will be assigned" during create?
   - Recommendation: Show "Round [next number] (auto-assigned)" in add mode, read-only in edit

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest (via client/vitest.config.ts) |
| Config file | client/vitest.config.ts |
| Quick run command | `cd client && npm test -- --run` |
| Full suite command | `cd client && npm test` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| INTCRUD-04 | View all interview rounds | unit | `npm test -- --run interviews` | No - needs creation |
| INTCRUD-02 | Edit existing interview | unit | `npm test -- --run interviews` | No - needs creation |

### Sampling Rate
- **Per task commit:** `cd client && npm test -- --run --reporter=dot`
- **Per wave merge:** `cd client && npm test`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `client/src/features/interviews/interviewsApi.ts` - RTK Query slice for interviews
- [ ] `client/src/features/interviews/types.ts` - Interview types
- [ ] `client/src/features/interviews/components/InterviewForm.tsx` - Modal form component
- [ ] `client/src/features/interviews/components/InterviewCard.tsx` - Card component
- [ ] `client/src/features/interviews/components/InterviewList.tsx` - List wrapper
- [ ] Framework install: `npm install @mui/x-date-pickers dayjs` - DateTimePicker dependency

*(Existing test infrastructure in client/src/app/store.ts will need interviewsApi reducer/middleware added)*

## Sources

### Primary (HIGH confidence)
- client/src/features/applications/applicationsApi.ts - RTK Query pattern
- client/src/features/applications/components/ApplicationForm.tsx - Modal form pattern
- client/src/features/applications/components/ApplicationKanban.tsx - Card display pattern
- client/src/features/ui/uiSlice.ts - Snackbar pattern
- client/src/services/rtk.ts - baseQuery configuration
- server/src/interviews/interviews.controller.ts - API endpoints
- server/src/interviews/interviews.service.ts - Business logic
- server/prisma/schema.prisma - InterviewType and InterviewOutcome enums

### Secondary (MEDIUM confidence)
- MUI v7 documentation - DateTimePicker component API
- CONTEXT.md - User decisions for this phase

### Tertiary (LOW confidence)
- None

## Metadata

**Confidence breakdown:**
- Standard Stack: HIGH - All libraries are established in project or clearly needed
- Architecture: HIGH - Following exact patterns from existing code
- Pitfalls: HIGH - Identified through code analysis

**Research date:** 2026-03-09
**Valid until:** 2026-04-08 (30 days for stable, MUI/React ecosystem)
