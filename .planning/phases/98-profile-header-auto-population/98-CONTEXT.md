# Phase 98: Profile Header Auto-Population - Context

**Gathered:** 2026-03-16
**Status:** Ready for planning

<domain>
## Phase Boundary

Pre-populate resume header fields from user profile when creating a NEW resume. When users create a new resume (no resume ID in URL), fetch their profile data and auto-fill the ContactHeaderStep with their name, email, phone, LinkedIn, portfolio URL, and location. Users can edit these pre-filled values. This does NOT apply when editing existing resumes.

</domain>

<decisions>
## Implementation Decisions

### Profile Fetch Timing
- Fetch profile data early in BuildResumeWorkflow, using useEffect on mount
- Check if resume is undefined (new resume) before fetching
- Fetch happens once when component mounts, not on every step visit
- Use React Query or similar for caching (existing pattern in codebase)

### Header Population Approach
- Use useEffect to fetch profile and update draft header state
- Only populate when: resume prop is undefined (new resume)
- Profile fetch happens asynchronously after initial draft is created
- Header is updated via actions.updateHeader() with mapped profile fields

### Field Mapping (per HEADAP-02)
- profile.fullName → header.headerDisplayName
- profile.email → header.headerEmail
- profile.phone → header.headerPhone
- profile.linkedInUrl → header.headerLinkedIn
- profile.portfolioUrl → header.headerWebsite
- profile.city + profile.state → header.headerLocation (combined with ", " separator)

### Loading UI
- Show inline loading indicator within ContactHeaderStep while profile fetches
- Use MUI CircularProgress or skeleton loaders for form fields
- Prevent race conditions by not rendering form until profile data is ready OR fetch completes
- If profile fetch fails, render form with empty fields (graceful degradation)

### Empty/Missing Profile Handling (per HEADAP-04)
- Missing or null profile fields default to empty string ""
- No error shown for missing profile data - just leave fields empty
- This allows users to fill in information even if they haven't set up their profile

### Profile Source Indication
- NOT implemented in v1 (deferred to HEADAP-07 in v2 requirements)
- Fields appear as normal editable fields with no visual distinction
- User can still edit all fields freely

### New vs Existing Resume Detection (per HEADAP-03)
- Check resume prop in BuildResumeWorkflow: undefined = new, object = existing
- Only trigger profile fetch and header population when resume is undefined
- This matches existing code pattern in toInitialDraft function

</decisions>

<specifics>
## Specific Ideas

No specific examples provided. Standard approach based on requirements.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- getProfile() API function: client/src/services/profile.ts - fetches user profile
- Profile interface: { id, email, fullName, phone, city, state, linkedInUrl, portfolioUrl }
- BuildResumeWorkflow: Already detects new vs existing resume via resume prop
- ContactHeaderStep: Already handles header state via props, editable by default
- useResumeBuilderDraft hook: Manages draft state with actions.updateHeader()

### Established Patterns
- API calls use fetch with auth headers (see profile.ts)
- Loading states use MUI skeletons (see BuildResumePage.tsx)
- Draft state managed via actions.updateHeader() pattern
- Existing pattern for conditional behavior: check if resume === undefined

### Integration Points
- BuildResumeWorkflow.tsx: Add useEffect to fetch profile when resume is undefined
- ContactHeaderStep already receives header prop - no changes needed there
- Profile fetch connects to existing /users/me API endpoint

</code_context>

<deferred>
## Deferred Ideas

None - discussion stayed within phase scope.

</deferred>

---

*Phase: 98-profile-header-auto-population*
*Context gathered: 2026-03-16*
