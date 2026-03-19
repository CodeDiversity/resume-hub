# Phase 98: Profile Header Auto-Population - Research

**Researched:** 2026-03-16
**Domain:** Resume Builder - User Profile Integration
**Confidence:** HIGH

## Summary

Phase 98 implements auto-population of resume header fields from user profile data when creating a NEW resume. This requires adding profile fetching logic to BuildResumeWorkflow.tsx that runs when the `resume` prop is undefined, maps profile fields to header fields via `actions.updateHeader()`, and shows a loading state while fetching.

**Primary recommendation:** Add a useEffect in BuildResumeWorkflow.tsx that fetches user profile via getProfile() when resume is undefined (new resume), maps the profile fields to header fields, and uses local state to track loading status for the ContactHeaderStep component.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Profile fetch timing: Fetch early in BuildResumeWorkflow using useEffect on mount
- Check if resume is undefined (new resume) before fetching
- Use React Query or similar for caching (existing pattern in codebase)
- Field mapping: fullName→headerDisplayName, email→headerEmail, phone→headerPhone, linkedInUrl→headerLinkedIn, portfolioUrl→headerWebsite, city+state→headerLocation
- Show inline loading indicator within ContactHeaderStep while profile fetches
- Use MUI CircularProgress or skeleton loaders for form fields

### Claude's Discretion
- Implementation details: useEffect vs useQuery pattern for profile fetching
- Exact loading indicator implementation (CircularProgress vs Skeleton)
- Error handling strategy for profile fetch failures

### Deferred Ideas (OUT OF SCOPE)
- "Populated from profile" indicator (HEADAP-07) - deferred to v2
- "Sync from Profile" button for existing resumes (HEADAP-08) - deferred to v2
- Profile change detection (HEADAP-09) - deferred to v2
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| HEADAP-01 | New resume creation fetches user profile data via getProfile() API | getProfile() exists in client/src/services/profile.ts, fetches from /users/me endpoint |
| HEADAP-02 | Resume header fields pre-populate from profile data (field mapping) | Profile type has fullName, email, phone, city, state, linkedInUrl, portfolioUrl that map to header fields |
| HEADAP-03 | Auto-population only occurs for NEW resumes (resume === null/undefined) | BuildResumeWorkflow receives resume prop, undefined for new resumes (see toInitialDraft) |
| HEADAP-04 | Empty/missing profile fields default to empty string in header | ContactHeaderStep already defaults null/undefined to '' in fieldValues useMemo |
| HEADAP-05 | Users can edit pre-populated fields in ContactHeaderStep | ContactHeaderStep already provides onHeaderChange callback, fields are editable by default |
| HEADAP-06 | Loading state shown while profile data fetches (prevents race condition) | Need to add loading state tracking, pass to ContactHeaderStep |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React (useEffect) | from react | Profile fetch on component mount | Standard React pattern for side effects |
| getProfile() | client/src/services/profile.ts | Fetch user profile from API | Existing service, uses /users/me endpoint |
| useResumeBuilderDraft | client/src/features/resumes/hooks | Manage draft state with actions.updateHeader() | Existing hook pattern in codebase |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| MUI CircularProgress | @mui/material | Loading spinner | Show loading while profile fetches |
| MUI Skeleton | @mui/material | Skeleton loaders | Alternative for form field loading |
| Profile interface | client/src/services/profile.ts | Type for profile data | Used for getProfile() return type |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| useEffect | React Query (useQuery) | More boilerplate but offers caching; existing codebase may use similar pattern |
| Direct fetch in useEffect | Custom hook for profile | More reusable but adds indirection |

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/resumes/components/build-resume/
├── BuildResumeWorkflow.tsx       # Add profile fetch useEffect here
└── steps/
    └── ContactHeaderStep.tsx     # Add loading prop support
```

### Pattern 1: Profile Auto-Population in BuildResumeWorkflow
**What:** Fetch profile data when creating a new resume, populate header fields
**When to use:** When resume prop is undefined (new resume creation)
**Example:**
```typescript
// In BuildResumeWorkflow.tsx
import { getProfile } from '@/services/profile';

// Add local state for profile loading
const [isProfileLoading, setIsProfileLoading] = useState(false);

// Add useEffect to fetch profile for new resumes
useEffect(() => {
  if (!resume) {
    setIsProfileLoading(true);
    getProfile()
      .then((profile) => {
        actions.updateHeader({
          headerDisplayName: profile.fullName ?? '',
          headerEmail: profile.email ?? '',
          headerPhone: profile.phone ?? '',
          headerLinkedIn: profile.linkedInUrl ?? '',
          headerWebsite: profile.portfolioUrl ?? '',
          headerLocation: [profile.city, profile.state].filter(Boolean).join(', ') || '',
        });
      })
      .catch(() => {
        // Graceful degradation: render form with empty fields
      })
      .finally(() => setIsProfileLoading(false));
  }
}, [resume, actions]);

// Pass loading state to ContactHeaderStep
{currentStep === 'contact-header' && (
  <ContactHeaderStep
    header={draft.header}
    onHeaderChange={actions.updateHeader}
    isLoading={isProfileLoading}
  />
)}
```

### Pattern 2: Loading State in ContactHeaderStep
**What:** Show loading UI while profile data fetches
**When to use:** When isLoading prop is true
**Example:**
```typescript
// In ContactHeaderStep.tsx
interface ContactHeaderStepProps {
  header: ResumeBuilderHeader;
  onHeaderChange: (header: Partial<ResumeBuilderHeader>) => void;
  isLoading?: boolean;  // Add optional loading prop
}

// Use skeleton loaders or disable form
{isLoading ? (
  <Stack spacing={2.5}>
    <Skeleton variant="text" width="30%" height={40} />
    <Skeleton variant="rectangular" height={56} />
    <Skeleton variant="rectangular" height={56} />
    ...
  </Stack>
) : (
  <Stack spacing={2.5}>
    // Form fields
  </Stack>
)}
```

### Anti-Patterns to Avoid
- **Fetching on every step visit:** Profile should fetch once on mount, not repeatedly
- **Fetching for existing resumes:** Only fetch when resume is undefined
- **Blocking UI until profile loads:** Show form with skeleton loaders, don't block navigation

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Profile data fetching | Custom API wrapper | getProfile() from profile.ts | Already implemented, uses correct endpoint and auth |
| State management | Create new Redux slice | Use existing actions.updateHeader() | Existing pattern, maintains consistency |
| Type definitions | Define custom profile type | Use Profile from profile.ts | Already defined with correct fields |

**Key insight:** The getProfile() service already exists and handles authentication. The implementation only needs to call it and map the response to header fields.

## Common Pitfalls

### Pitfall 1: Fetching Profile for Existing Resumes
**What goes wrong:** Editing an existing resume gets populated with profile data, overwriting user's custom header
**Why it happens:** Not checking if resume is undefined before fetching
**How to avoid:** Add explicit check: `if (!resume) { fetchProfile... }`
**Warning signs:** Existing resume headers being overwritten by profile data

### Pitfall 2: Race Condition with Multiple Fetches
**What goes wrong:** Profile fetch triggers on every render due to missing dependency or cleanup
**Why it happens:** useEffect without proper dependency array or no cleanup
**How to avoid:** Use appropriate dependency array `[resume, actions]`, consider abort controller for cleanup
**Warning signs:** Multiple API calls, console network errors

### Pitfall 3: Not Handling Missing Profile Fields
**What goes wrong:** null/undefined profile fields cause issues in header
**Why it happens:** Not using nullish coalescing (??) or fallback
**How to avoid:** Use `profile.fullName ?? ''` to default to empty string
**Warning signs:** Fields showing "null" or "undefined" in UI

### Pitfall 4: Not Showing Loading State
**What goes wrong:** User sees empty form briefly before data appears, potential race condition
**Why it happens:** Not tracking or displaying loading state
**How to avoid:** Add loading state with Skeleton components in ContactHeaderStep
**Warning signs:** Form flash before data populates

## Code Examples

### Profile Fetch and Header Population
```typescript
// Source: Based on existing patterns in BuildResumeWorkflow.tsx lines 262-297 (toInitialDraft)
useEffect(() => {
  // Only fetch profile for new resumes (when resume is undefined)
  if (resume === undefined) {
    setIsProfileLoading(true);
    getProfile()
      .then((profile) => {
        // Map profile fields to header fields (per HEADAP-02)
        actions.updateHeader({
          headerDisplayName: profile.fullName ?? '',
          headerEmail: profile.email ?? '',
          headerPhone: profile.phone ?? '',
          headerLinkedIn: profile.linkedInUrl ?? '',
          headerWebsite: profile.portfolioUrl ?? '',
          // Combine city and state with ", " separator
          headerLocation: [profile.city, profile.state]
            .filter(Boolean)
            .join(', ') || '',
        });
      })
      .catch(() => {
        // Graceful degradation: empty fields (per HEADAP-04)
      })
      .finally(() => {
        setIsProfileLoading(false);
      });
  }
}, [resume, actions]);  // Dependencies: only run when resume changes
```

### Loading State in ContactHeaderStep
```typescript
// Source: Existing MUI patterns in codebase
import { Skeleton, Stack, TextField } from '@mui/material';

// In component props
interface ContactHeaderStepProps {
  header: ResumeBuilderHeader;
  onHeaderChange: (header: Partial<ResumeBuilderHeader>) => void;
  isLoading?: boolean;
}

// In render
{isLoading ? (
  <Stack spacing={2.5}>
    <Skeleton variant="text" width="30%" height={24} />
    <Skeleton variant="rectangular" height={56} />
    <Skeleton variant="rectangular" height={56} />
    <Skeleton variant="rectangular" height={56} />
    <Skeleton variant="rectangular" height={56} />
    <Skeleton variant="rectangular" height={56} />
    <Skeleton variant="rectangular" height={56} />
  </Stack>
) : (
  // Existing form fields
)}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Manual header entry | Auto-population from profile | New in Phase 98 | Reduces user data entry for new resumes |
| No profile integration | Profile data integration | New in Phase 98 | Leverages existing user profile data |

**Deprecated/outdated:**
- None - this is a new feature

## Open Questions

1. **Should we use React Query instead of useEffect?**
   - What we know: Current codebase has RTK Query patterns (bulletsApi, skillsApi), but profile.ts uses direct fetch
   - What's unclear: Whether to refactor profile.ts to use RTK Query or continue with direct fetch
   - Recommendation: Use direct fetch in useEffect for simplicity, matches existing profile.ts implementation

2. **Should profile fetch happen in parallel with initial draft creation?**
   - What we know: toInitialDraft runs once on mount, profile can fetch asynchronously
   - What's unclear: Whether this causes visible flash before data appears
   - Recommendation: Show loading state in ContactHeaderStep to handle async gap

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest |
| Config file | client/vitest.config.ts |
| Quick run command | `npm run test:ci` from root |
| Full suite command | `npm run test:ci` from root |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|---------------|
| HEADAP-01 | Profile fetched for new resumes | unit | `npm run test:ci` | YES - BuildResumeWorkflow.test.tsx |
| HEADAP-02 | Header fields populated from profile | unit | `npm run test:ci` | NO - need test |
| HEADAP-03 | No fetch for existing resumes | unit | `npm run test:ci` | NO - need test |
| HEADAP-04 | Empty profile fields default to empty string | unit | `npm run test:ci` | NO - need test |
| HEADAP-05 | Pre-populated fields are editable | unit | `npm run test:ci` | YES - ContactHeaderStep.test.tsx |
| HEADAP-06 | Loading state shown while fetching | unit | `npm run test:ci` | NO - need test |

### Wave 0 Gaps
- [ ] `client/src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.profile-auto-population.test.tsx` — covers HEADAP-01, HEADAP-02, HEADAP-03, HEADAP-04, HEADAP-06
- [ ] `client/src/features/resumes/components/build-resume/steps/__tests__/ContactHeaderStep.loading.test.tsx` — covers HEADAP-06

*(Existing test infrastructure: Vitest with React Testing Library, MUI component testing)*

## Sources

### Primary (HIGH confidence)
- `client/src/services/profile.ts` - getProfile() function implementation
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` - Component structure, toInitialDraft pattern
- `client/src/features/resumes/components/build-resume/steps/ContactHeaderStep.tsx` - Header form handling
- `client/src/features/resumes/hooks/useResumeBuilderDraft.ts` - actions.updateHeader() pattern
- `client/src/features/resumes/components/build-resume/types.ts` - ResumeBuilderHeader type definition

### Secondary (MEDIUM confidence)
- STATE.md - Confirms profile header auto-population uses getProfile() service
- 98-CONTEXT.md - User decisions on implementation approach
- REQUIREMENTS.md - HEADAP-01 through HEADAP-06 requirements

### Tertiary (LOW confidence)
- None

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All libraries/services already exist in codebase
- Architecture: HIGH - Uses existing patterns (useEffect, actions.updateHeader)
- Pitfalls: HIGH - Clear what to avoid based on requirements

**Research date:** 2026-03-16
**Valid until:** 30 days (stable implementation pattern)