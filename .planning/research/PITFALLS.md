# Domain Pitfalls: Profile-to-Resume Auto-Population

**Feature:** Header Auto-Population from User Profile
**Context:** Adding auto-population to existing Resume Hub app
**Researched:** 2026-03-16
**Confidence:** MEDIUM — Based on documented form library behavior + general UX patterns

---

## Critical Pitfalls

### Pitfall 1: Overwriting Existing Resume Header Data

**What goes wrong:** Auto-population blindly overwrites any existing resume header data that the user may have intentionally set differently.

**Why it happens:** Treating every new resume as a fresh fill-from-profile without checking if header data already exists.

**Consequences:**
- User loses customizations they made for specific resumes
- Different resumes may need different contact info (e.g., using a different phone number for privacy)
- Erosion of trust when user-entered data disappears

**Prevention:**
- Only auto-populate when creating a NEW resume, not when editing existing ones
- Check if resume header fields already have values before applying profile data
- Provide clear UI indication when data came from profile vs. was manually entered

**Detection:** User complaints about resume-specific contact info being reset or missing

---

### Pitfall 2: Field Mapping Mismatches

**What goes wrong:** Profile fields don't cleanly map to resume header fields, causing unexpected behavior or empty data.

**Why it happens:**
- Profile has `city` + `state` separately, resume header expects combined `headerLocation`
- Profile may have `linkedInUrl`, resume expects `headerLinkedIn`
- Null/undefined in profile results in empty fields with no indication

**Consequences:**
- Location field shows empty or partial data
- Users must re-enter information that should have been pulled
- Confusion about which source (profile vs. manual) provides what data

**Prevention:**
- Create explicit mapper function with transformation logic:
  ```typescript
  const mapProfileToHeader = (profile: Profile): Partial<ResumeHeader> => ({
    headerDisplayName: profile.fullName || '',
    headerEmail: profile.email || '',
    headerPhone: profile.phone || '',
    headerLinkedIn: profile.linkedInUrl || '',
    headerWebsite: profile.portfolioUrl || '',
    headerLocation: [profile.city, profile.state].filter(Boolean).join(', ') || '',
  })
  ```
- Add validation to ensure required fields exist in profile before auto-populating
- Show warning UI when profile data is incomplete

**Detection:** Empty location fields, missing LinkedIn/website in rendered resumes

---

### Pitfall 3: Race Condition with Async Profile Loading

**What goes wrong:** Resume form initializes before profile data loads, resulting in empty fields that never get populated.

**Why it happens:**
- Profile API call is slower than resume form initialization
- Component renders before `useEffect` or async handler completes
- Using `defaultValues` that gets set once but profile arrives later

**Consequences:**
- Users see empty fields despite profile having data
- Form submission uses empty values instead of profile data
- Confusing UX when some fields populate and others don't

**Prevention:**
- Use loading state to prevent form interaction until profile data is available
- Consider skeleton loaders or disabled state during data fetch
- For React Hook Form: use `reset()` with profile data AFTER it arrives, not `defaultValues` alone
- Ensure profile query uses proper caching so reloads are fast

**Detection:** Reports of empty header fields despite having profile data; inconsistent behavior on reload

---

## Moderate Pitfalls

### Pitfall 4: Form Values Override Confusion

**What goes wrong:** In React Hook Form, passing `values` prop overrides `defaultValues` unexpectedly, causing profile data to overwrite user's current form state.

**Why it happens:** Not understanding React Hook Form's behavior where `values` takes precedence over `defaultValues` unless `resetOptions: { keepDefaultValues: true }` is set.

**Consequences:**
- User edits form, then profile refreshes, their edits get overwritten
- Data loss when form re-renders with new profile data

**Prevention:**
- Use `defaultValues` for initial population only
- If you need to update after initial load, use `reset()` with `{ keepDirtyValues: true }` option
- Understand the difference between `defaultValues` (initial), `values` (controlled override), and `reset()` (replace state)

**Detection:** User edits disappearing after profile data refreshes; form state feels unstable

---

### Pitfall 5: Breaking Per-Resume Customization

**What goes wrong:** Auto-population creates expectation that profile and resume should always stay in sync, but resume headers are intentionally per-resume.

**Why it happens:**
- User updates profile, expects all resumes to reflect change
- User edits one resume header, expects it to sync back to profile
- No clear mental model of profile vs. per-resume ownership

**Consequences:**
- Users confused about which changes propagate where
- Feature feels incomplete or broken
- Support burden increases

**Prevention:**
- Clear UI labeling: "Copied from profile" vs "Resume-specific"
- Explicit user action required to re-sync from profile (button click, not automatic)
- Do NOT auto-update existing resumes when profile changes — only new resumes get auto-population
- Document the behavior: profile is a "template" for new resumes, not a live sync

**Detection:** Users expecting profile updates to propagate to existing resumes

---

### Pitfall 6: Stale Cache Usage

**What goes wrong:** Using cached profile data that is outdated, causing resume to have old information.

**Why it happens:**
- Relying on default RTK Query cache without proper invalidation
- Profile was updated but cached version is still served
- No cache-and-fetch behavior for fresh data

**Consequences:**
- Resume has outdated contact info
- User doesn't realize profile wasn't updated everywhere
- PDF exports contain wrong data

**Prevention:**
- Configure RTK Query to refetch on mount for this specific query
- Use `refetchOnMountOrArgChange: true` for profile when entering resume builder
- Add "refresh from profile" button for manual reload
- Clear relevant cache entries when profile is updated

**Detection:** Exported PDFs have old phone/email; profile shows newer data than resume

---

## Minor Pitfalls

### Pitfall 7: Missing Empty-State Handling

**What goes wrong:** No graceful handling when profile fields are empty, leaving users without guidance.

**Why it happens:** Assuming profile always has complete data.

**Consequences:**
- Empty fields with no explanation
- User doesn't know they need to fill profile first
- Poor UX when profile is incomplete

**Prevention:**
- Show placeholder text: "Add to profile to auto-fill"
- Provide direct link to complete profile
- Detect incomplete profile and show inline prompt

**Detection:** Empty header fields with no call-to-action

---

### Pitfall 8: Title Field Has No Source

**What goes wrong:** Resume header has `headerTitle` (job target), but profile has no corresponding field.

**Why it happens:**
- Profile stores: fullName, email, phone, city, state, linkedInUrl, portfolioUrl
- Resume header needs: headerDisplayName, headerTitle, headerEmail, headerPhone, headerLinkedIn, headerWebsite, headerLocation
- `headerTitle` (job target) has no profile source

**Consequences:**
- Users expect auto-population but field remains empty
- Appears as incomplete feature implementation

**Prevention:**
- Acknowledge this field cannot be auto-populated from current profile schema
- Leave blank with placeholder: "Enter job title"
- Consider this for future profile schema enhancement
- Document clearly in UI that job title is resume-specific

**Detection:** Confusion about why title isn't filled; users expecting profile to provide job target

---

## Phase-Specific Warnings

| Phase / Topic | Likely Pitfall | Mitigation |
|---------------|---------------|------------|
| New resume creation | Pitfall #1: Overwriting existing headers | Only auto-populate NEW resumes, check for existing data first |
| Form initialization | Pitfall #3: Race condition | Use loading states, ensure profile loads before form renders |
| Profile data mapping | Pitfall #2: Field mismatch | Explicit mapper function, handle city+state combination |
| Form state management | Pitfall #4: Values override | Use reset() with keepDirtyValues, understand defaultValues vs values |
| User education | Pitfall #5: Sync expectations | Clear UI labels, document template-vs-sync behavior |
| Data freshness | Pitfall #6: Stale cache | Configure refetchOnMount, add manual refresh button |

---

## Field Mapping Reference

| Profile Field | Resume Header Field | Transformation |
|---------------|---------------------|-----------------|
| `fullName` | `headerDisplayName` | Direct copy |
| `email` | `headerEmail` | Direct copy |
| `phone` | `headerPhone` | Direct copy |
| `linkedInUrl` | `headerLinkedIn` | Direct copy |
| `portfolioUrl` | `headerWebsite` | Direct copy |
| `city` + `state` | `headerLocation` | Join with ", " |
| N/A | `headerTitle` | Cannot populate (no source) |

---

## Sources

- React Hook Form Documentation — defaultValues vs values behavior, reset options
- Redux Toolkit Query — caching and refetch strategies
- General form UX best practices — empty state handling, data ownership clarity
- Context7 WebFetch: React Hook Form useForm documentation

**Confidence:** MEDIUM — Based on documented form library behavior + general UX patterns for profile-data features. Web search had technical issues limiting external verification.
