# Architecture: Header Auto-Population

**Feature:** Pre-populate resume builder header with user profile data
**Researched:** 2026-03-16
**Confidence:** HIGH

## Executive Summary

The Header Auto-Population feature fetches the current user's profile data and maps it to the resume header fields when initializing a new resume draft. The integration point is in `BuildResumeWorkflow.tsx` where the `toInitialDraft()` function transforms profile data into the `ResumeBuilderHeader` format.

**Key finding:** The profile fetching infrastructure already exists (`getProfile()` from `services/profile.ts`). The work is in modifying the draft initialization to accept and map profile data to header fields.

## Data Mapping

### Profile Schema (source)
```
Profile {
  fullName: string | null
  email: string
  phone: string | null
  city: string | null
  state: string | null
  linkedInUrl: string | null
  portfolioUrl: string | null
}
```

### ResumeBuilderHeader Schema (target)
```
ResumeBuilderHeader {
  headerDisplayName: string | null    <- profile.fullName
  headerTitle: string | null          <- (NOT IN PROFILE - user input)
  headerEmail: string | null          <- profile.email
  headerPhone: string | null          <- profile.phone
  headerLinkedIn: string | null       <- profile.linkedInUrl
  headerWebsite: string | null        <- profile.portfolioUrl
  headerLocation: string | null       <- profile.city + ", " + profile.state
}
```

## Component Boundaries

| Component | Responsibility | Communicates With |
|-----------|---------------|-------------------|
| `BuildResumeWorkflow` | Orchestrates resume building, initializes draft | Uses `toInitialDraft()` to create initial state |
| `toInitialDraft()` | Transforms Resume + Profile into ResumeBuilderDraft | Receives optional Profile, maps to header |
| `ContactHeaderStep` | Renders header form fields | Receives header + onHeaderChange from draft |
| `profile.ts` | Fetches user profile via `getProfile()` | Calls `/users/me` endpoint |

## Data Flow

```
[New Resume Flow]
      |
      v
BuildResumeWorkflow loads
      |
      v
Fetch Profile via getProfile() /users/me
      |
      v
toInitialDraft(resume?, jobId?, profile?) -> ResumeBuilderDraft
      |
      |--- header populated from profile if empty
      |
      v
Draft passed to useResumeBuilderDraft(initialDraft)
      |
      v
ContactHeaderStep receives draft.header
      |
      v
User edits/accepts pre-filled values
```

## Integration Points

### 1. Profile Fetching (MODIFY)
**Location:** `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`
**Action:** Add profile fetching using existing `getProfile()` from `services/profile.ts`

```typescript
// Fetch profile when creating new resume (no resume prop)
const { data: profile } = useQuery({
  queryKey: ['profile'],
  queryFn: getProfile,
  enabled: !resume, // Only fetch for new resumes
});
```

### 2. Draft Initialization (MODIFY)
**Location:** `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` - `toInitialDraft()` function (line 262-297)
**Change:** Accept optional profile parameter and map to header fields

```typescript
const toInitialDraft = (
  resume?: Resume,
  initialJobId?: string,
  profile?: Profile,  // NEW PARAMETER
): ResumeBuilderDraft => {
  // ... existing logic ...

  // If no resume header exists, populate from profile
  const headerFromResume = {
    headerDisplayName: resume?.headerDisplayName,
    headerTitle: resume?.headerTitle,
    headerEmail: resume?.headerEmail,
    headerPhone: resume?.headerPhone,
    headerLinkedIn: resume?.headerLinkedIn,
    headerWebsite: resume?.headerWebsite,
    headerLocation: resume?.headerLocation,
  };

  const header = {
    headerDisplayName: headerFromResume.headerDisplayName ?? profile?.fullName ?? null,
    headerTitle: headerFromResume.headerTitle ?? null,
    headerEmail: headerFromResume.headerEmail ?? profile?.email ?? null,
    headerPhone: headerFromResume.headerPhone ?? profile?.phone ?? null,
    headerLinkedIn: headerFromResume.headerLinkedIn ?? profile?.linkedInUrl ?? null,
    headerWebsite: headerFromResume.headerWebsite ?? profile?.portfolioUrl ?? null,
    headerLocation: headerFromResume.headerLocation ??
      (profile?.city && profile?.state ? `${profile.city}, ${profile.state}` :
       profile?.city ?? profile?.state ?? null),
  };

  return { header, /* ... */ };
};
```

### 3. Workflow Component Update (MODIFY)
**Location:** `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` line 312-315
**Change:** Pass profile to `toInitialDraft()`

```typescript
const initialDraft = useMemo(
  () => toInitialDraft(resume, initialJobId, profile),
  [resume, initialJobId, profile],
);
```

## Modified vs New Components

### New Components
- None required - existing infrastructure is sufficient

### Modified Components

| Component | Change Type | Description |
|-----------|-------------|-------------|
| `BuildResumeWorkflow.tsx` | Modify | Add profile query, pass to toInitialDraft |
| `toInitialDraft()` function | Modify | Accept optional profile, map to header |

### No Changes Needed

| Component | Reason |
|-----------|--------|
| `ContactHeaderStep.tsx` | Already handles header display and onChange |
| `services/profile.ts` | Already has getProfile() |
| `builderSlice.ts` | Already handles header updates |
| Existing resume loading | Uses resume-specific header if present |

## Build Order

1. **Add profile query** - Fetch profile in BuildResumeWorkflow using React Query
2. **Modify toInitialDraft** - Accept profile parameter, map fields to header
3. **Pass profile to draft** - Update useMemo dependency
4. **Test new resume flow** - Verify header auto-populates for new resumes
5. **Test edit resume flow** - Verify existing resume header preserved (not overwritten)

## Anti-Patterns to Avoid

### Don't Overwrite Existing Resume Headers
**What:** Always use resume-specific header if it exists, only fall back to profile for new resumes
**Why:** Users may have resume-specific contact info (e.g., different email per resume)
**Fix:** Check `!resume` before using profile data as primary source

### Don't Block Resume Editing
**What:** Profile fetch should not block editing existing resumes
**Why:** Performance - unnecessary API call when editing existing resume
**Fix:** Use `enabled: !resume` condition on the query

### Don't Duplicate Validation Logic
**What:** Don't re-implement field normalization in the mapping layer
**Why:** ContactHeaderStep already normalizes (phone format, URL, LinkedIn)
**Fix:** Pass profile data through ContactHeaderStep's onBlur handlers to normalize

## Scalability Considerations

| Concern | At 100 users | At 10K users | At 1M users |
|---------|--------------|--------------|-------------|
| Profile API | Single /users/me call | Single /users/me call | Single /users/me call |
| Cache strategy | React Query default | React Query stale time | React Query + server cache |
| Performance | <50ms | <50ms | <50ms (cached) |

## Sources

- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` - Workflow orchestration, toInitialDraft function
- `client/src/features/resumes/components/build-resume/steps/ContactHeaderStep.tsx` - Header form, field handling
- `client/src/services/profile.ts` - Profile API client, getProfile function
- `client/src/features/resumes/components/build-resume/types.ts` - ResumeBuilderHeader type definition

---
*Architecture research for: Header Auto-Population feature*
*Researched: 2026-03-16*
