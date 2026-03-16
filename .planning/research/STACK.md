# Stack Research: Header Auto-Population Feature

**Domain:** Resume Builder - User Profile Integration
**Researched:** 2026-03-16
**Confidence:** HIGH

## Summary

**No new stack additions required.** The existing tech stack already provides all necessary capabilities for auto-populating resume header fields from user profile data. This is purely an integration task using existing patterns.

## Recommended Stack

### Core Technologies Already in Place

| Technology | Version | Purpose | Why It Works for This Feature |
|------------|---------|---------|------------------------------|
| React | 19 | UI framework | Handles form state and data mapping |
| Redux Toolkit | Latest | State management | Manages draft state in resume builder |
| Material UI | 7 | Component library | ContactHeaderStep uses MUI TextField |
| React Hook Form | Latest | Form handling | Already used in ProfilePage |
| Zod | Latest | Validation | Already used for profile schema |
| NestJS | 11 | Backend | Has /users/me endpoint |
| Prisma | 6 | ORM | Already connects to PostgreSQL |

### Supporting Libraries (Already Available)

| Library | Purpose | When to Use |
|---------|---------|-------------|
| getProfile() service | Fetch user profile from /users/me | Already exists in client/src/services/profile.ts |
| ProfilePage pattern | Profile data handling | Demonstrates useEffect + getProfile() pattern |

## Field Mapping Implementation

The feature requires mapping profile fields to resume header fields:

| Profile Field | Header Field | Mapping Logic |
|---------------|--------------|----------------|
| fullName | headerDisplayName | Direct map |
| email | headerEmail | Direct map |
| phone | headerPhone | Direct map |
| linkedInUrl | headerLinkedIn | Direct map |
| portfolioUrl | headerWebsite | Direct map |
| city + state | headerLocation | Combine: "city, state" (handle null values) |

## Installation

```bash
# No new packages needed - all dependencies already installed
# This feature only requires integration code
```

## Where Changes Happen

| Component | Change Type | Description |
|-----------|-------------|-------------|
| BuildResumeWorkflow.tsx | Integration | Fetch profile on mount, populate initial draft header |
| Optional: profileToHeader utility | New (optional) | Reusable mapping function for consistency |

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Use existing getProfile() | Create new RTK Query endpoint | Not needed - current service works |
| Client-side mapping | Server-side auto-population on resume create | More complex, less user control |
| Direct pre-population | User confirmation before applying | Could be added as V2 |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Creating new profile API endpoint | Current /users/me works perfectly | Existing getProfile() |
| RTK Query if not already in use | Simpler to use existing service pattern | Match existing pattern in codebase |
| Auto-save without user review | User may want different info per resume | Let user edit pre-filled values |

## Integration with Existing Stack

### Existing Patterns to Reuse

The ProfilePage.tsx already demonstrates the exact pattern needed:

1. **Fetch on mount** - useEffect calling getProfile()
2. **Map to form values** - toFormValues() function converts profile to form shape
3. **Populate form** - reset() with mapped values

```typescript
// From ProfilePage.tsx - reuse this pattern
useEffect(() => {
  const loadProfile = async () => {
    const result = await getProfile();
    setProfile(result);
    reset(toFormValues(result));  // Populate form with profile data
  };
  loadProfile();
}, []);
```

### Where to Add Profile Data

In BuildResumeWorkflow.tsx, the `toInitialDraft` function currently initializes header from resume:

```typescript
// Current - starts empty for new resumes
header: {
  headerDisplayName: resume?.headerDisplayName,
  // ... other fields
},
```

The change would:
1. Fetch profile data (new useEffect)
2. Use profile data when resume has no header values
3. Still allow user to edit pre-filled values

## Version Compatibility

All existing versions are compatible - this is a read-only integration using existing APIs.

## Sources

- client/src/services/profile.ts — Profile fetching service (getProfile)
- client/src/pages/ProfilePage.tsx — Existing pattern for profile data handling
- client/src/features/resumes/components/build-resume/steps/ContactHeaderStep.tsx — Header form component
- server/src/users/users.controller.ts — Backend /users/me endpoint verification

---

*Stack research for: Header Auto-Population Feature*
*Researched: 2026-03-16*