# Roadmap: Resume Hub

## Completed Milestones

- [v3.6: Multiple Resume Templates](milestones/v3.6-ROADMAP.md) (2026-03-12)

## Current Milestone: v3.7 Profile UX Refresh

**Goal:** Refresh the profile page so it feels more polished, easier to scan, and more comfortable to edit across desktop and mobile without changing the profile data model.

**Phases:** 3
**Requirements mapped:** 9 / 9
**Coverage:** 100% ✓

| # | Phase | Goal | Requirements | Success Criteria |
|---|-------|------|--------------|------------------|
| 75 | Profile Information Architecture | Redesign the read-only profile experience with clearer sections, hierarchy, and incomplete-state presentation. | PROF-01, PROF-02, PROF-03 | 4 | [COMPLETED] |
| 76 | Edit Flow and Feedback Polish | Refresh the edit experience, action clarity, save feedback, validation visibility, and unsaved-change safety without changing data semantics. | EDIT-01, EDIT-03, SAFE-01, SAFE-02, SAFE-03 | 5 | [COMPLETED] |
| 77 | Responsive and Accessibility Hardening | Ensure the refreshed profile experience remains comfortable and reliable on mobile and preserves accessible interaction patterns. | EDIT-02 | 4 |

## Phase Details

### Phase 75: Profile Information Architecture
**Goal:** Redesign the read-only profile layout with a stronger visual hierarchy and clearer grouping.

**Requirements:** PROF-01, PROF-02, PROF-03

**Plans:** 1 plan

**Success criteria:**
1. User sees profile information grouped into clearly labeled sections rather than a flat stack of values.
2. User can quickly distinguish primary identity details from supporting contact, location, and professional link content.
3. User can identify when profile information is missing through explicit incomplete or empty-state treatment.
4. The refreshed view feels visually polished without introducing new profile fields or backend dependencies.

**Plans:**
- [x] 75-01-PLAN.md — Refactor and redesign the profile read-only experience for improved information architecture.

### Phase 76: Edit Flow and Feedback Polish
**Goal:** Bring the edit experience up to the same quality level as the refreshed read-only view while preserving all existing safety behavior.

**Requirements:** EDIT-01, EDIT-03, SAFE-01, SAFE-02, SAFE-03

**Success criteria:**
1. User edits profile fields in grouped sections that match the read-only information architecture.
2. User can clearly identify the primary save action and the secondary cancel action while editing.
3. User sees clear in-page saved or saving feedback while the existing snackbar behavior remains intact.
4. User still receives field-level LinkedIn and portfolio URL validation within the refreshed layout.
5. User still receives discard confirmation and unsaved-change protection for cancel, in-app navigation, and browser unload.

### Phase 77: Responsive and Accessibility Hardening
**Goal:** Harden the refreshed profile page for smaller screens and accessible interaction.

**Requirements:** EDIT-02

**Success criteria:**
1. User can edit profile fields on mobile-width screens without cramped or awkward side-by-side layouts.
2. User can complete profile editing with stable action placement and readable spacing on narrow screens.
3. User retains accessible labels, heading structure, focus visibility, and readable feedback states after the refresh.
4. The profile page regression suite covers the responsive and accessibility-sensitive parts of the refreshed experience.

---

## Next Up

**Phase 75: Profile Information Architecture** — Redesign the read-only profile experience with clearer sections, hierarchy, and incomplete-state cues.

`$gsd-discuss-phase 75`

Also available: `$gsd-plan-phase 75`
