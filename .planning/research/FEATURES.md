# Feature Research: Header Auto-Population

**Domain:** Resume Builder - Contact Header Pre-population
**Researched:** 2026-03-16
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Fetch profile data via API | Users expect their saved profile data to be available system-wide | LOW | Already have getProfile() endpoint at /users/me |
| Pre-populate header on new resume | Users create multiple resumes and hate re-entering same info | LOW | Map profile fields to header fields |
| Edit pre-filled data | Users may want different contact info per resume (e.g., different email for tech vs creative roles) | LOW | Already editable via ContactHeaderStep |
| Handle missing profile fields gracefully | New users may not have filled profile yet | LOW | Default to empty strings, not crash |
| Combine city + state for location | Profile has separate city/state, resume header has single location field | LOW | Format as "City, State" e.g., "San Francisco, CA" |

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required, but valuable.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Auto-populate confirmation UI | Shows user what was pulled from profile, builds trust | MEDIUM | Visual indication "Populated from your profile" |
| Profile change propagation | Updating profile updates future resumes, not existing ones (preserves per-resume customization) | MEDIUM | Clear distinction between new vs existing resumes |
| "Use profile" button for existing resumes | Allow users to overwrite current header with profile data on demand | LOW | Manual trigger, not automatic |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Auto-update existing resumes when profile changes | Users might want profile changes to apply everywhere | Breaks per-resume customization - if user intentionally set different info on a resume, they lose it silently | Keep it manual: new resumes only, or explicit "Sync from Profile" action |
| Force all resumes to use profile data | Simplifies management | Removes flexibility users need for tailored applications | Let users choose per-resume |
| Pre-populate job target title from profile | Profile doesn't have job title | Would require asking users for "default title" in profile settings, adds complexity | Keep title blank for user to fill per resume |

## Field Mapping

```
Profile Fields                    Resume Header Fields
─────────────────────────────────────────────────────────
fullName           ────────────>  headerDisplayName
email              ────────────>  headerEmail
phone              ────────────>  headerPhone
linkedInUrl        ────────────>  headerLinkedIn
portfolioUrl       ────────────>  headerWebsite
city + state       ────────────>  headerLocation (format: "City, State")
```

**Location formatting edge cases:**
- Both city and state exist: "San Francisco, CA"
- Only city exists: "San Francisco"
- Only state exists: "CA"
- Neither exists: empty string

## Feature Dependencies

```
[Fetch Profile API] ──provides data──> [Pre-populate Header]
                                           │
                    ┌──────────────────────┴──────────────────────┐
                    │                                             │
              [New Resume]                                   [Edit Existing]
                    │                                             │
                    └──auto-populate (on creation)          manual "sync" (on demand)
```

### Dependency Notes

- **Fetch Profile API required for pre-population:** The getProfile() service already exists at /users/me endpoint - no backend work needed
- **Pre-populate on new resume, not existing:** Preserves user自定义 per-resume headers - automatic sync would cause data loss on existing resumes
- **Manual sync optional feature:** Users can explicitly request to overwrite their current header with profile data if they want

## MVP Definition

### Launch With (v1)

Minimum viable product - what's needed to validate the concept.

- [x] Fetch current user's profile data via API — Already exists (getProfile)
- [x] Pre-populate resume builder header on new resume creation — Core value prop
- [x] Allow users to edit pre-filled data — Already works (ContactHeaderStep is fully editable)
- [x] Handle missing/null profile fields gracefully — Default to empty strings

### Add After Validation (v1.x)

Features to add once core is working.

- [ ] "Populated from profile" indicator in UI — Builds user trust, shows data source
- [ ] Manual "Sync from Profile" button on existing resumes — For users who want to overwrite with current profile data

### Future Consideration (v2+)

Features to defer until product-market fit is established.

- [ ] Profile change notification — "Your profile changed, X resumes may be outdated" (low value, adds noise)
- [ ] Bulk sync across multiple resumes — Rare use case, adds complexity

## Edge Cases and User Expectations

### Edge Case 1: New user with empty profile
**Scenario:** User has never filled out their profile
**Expected behavior:** Resume header fields are empty (not crash)
**User expectation:** "I need to fill in my contact info" - clear they must enter it manually

### Edge Case 2: Profile has partial data
**Scenario:** User filled name and email, but not phone or location
**Expected behavior:** Only populate fields with data, leave others empty
**User expectation:** "Good, it got my name and email, I'll fill the rest"

### Edge Case 3: User edits pre-populated field
**Scenario:** User changes email from profile value to something else
**Expected behavior:** Change is saved to resume-specific header, not profile
**User expectation:** "My resume uses a different email for this role - that's intentional"

### Edge Case 4: User creates second resume
**Expected behavior:** Second resume ALSO gets pre-populated from profile (same as first)
**User expectation:** "Great, I don't have to re-enter again"

### Edge Case 5: User updates profile later
**Scenario:** User changes their profile phone number after creating resumes
**Expected behavior:** Existing resumes retain their current header values (profile change does NOT auto-propagate)
**User expectation:** "My old resumes keep their values - good, I might have needed different info there"

### Edge Case 6: Portfolio URL used as website
**Scenario:** Profile has portfolioUrl but user wants personal website instead
**Expected behavior:** pre-populated with portfolioUrl, user can change to anything
**User expectation:** "It used my portfolio URL, but I can type my personal site instead"

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Fetch profile data | HIGH | LOW (already exists) | P1 |
| Pre-populate new resume | HIGH | LOW | P1 |
| Edit pre-filled data | HIGH | LOW (already works) | P1 |
| Handle null/missing fields | HIGH | LOW | P1 |
| "Populated from profile" indicator | MEDIUM | MEDIUM | P2 |
| Manual sync for existing resumes | MEDIUM | LOW | P2 |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

## Implementation Notes

### When to trigger auto-population
- **New resume (from scratch):** Auto-populate on creation
- **Edit existing resume:** Do NOT auto-populate (preserve user's existing header data)
- **Resume cloned from template:** Auto-populate (treat as new)

### Data flow
1. User clicks "New Resume" or selects template
2. BuildResumeWorkflow initializes draft state
3. BEFORE rendering ContactHeaderStep, fetch profile data
4. Map profile fields to header fields
5. Render ContactHeaderStep with pre-filled values
6. User can edit any field - changes stored in resume draft, NOT profile

### Key distinction to maintain
- Profile = user's canonical, global information
- Resume header = resume-specific, can differ per resume
- Auto-populate is a convenience, NOT a sync relationship

## Sources

- Profile service: client/src/services/profile.ts (getProfile endpoint)
- Resume header step: client/src/features/resumes/components/build-resume/steps/ContactHeaderStep.tsx
- BuildResumeWorkflow: client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx
- Project context: .planning/PROJECT.md (v3.13 milestone)

---
*Feature research for: Header Auto-Population*
*Researched: 2026-03-16*