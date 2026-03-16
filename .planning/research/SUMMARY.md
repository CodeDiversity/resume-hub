# Project Research Summary

**Project:** Resume Hub - Header Auto-Population
**Domain:** Resume Builder - User Profile Integration
**Researched:** 2026-03-16
**Confidence:** HIGH

## Executive Summary

The Header Auto-Population feature pre-populates resume builder header fields with user profile data when creating a new resume. This is a low-complexity integration task using existing infrastructure—no new stack dependencies required. The core value is reducing friction for users who create multiple resumes by eliminating repeated contact info entry. The key architectural decision is to populate from profile only for NEW resumes, preserving any existing per-resume headers when editing.

Key risks center on data overwriting: auto-population must never overwrite intentionally-different resume-specific contact info. Research identified 3 critical pitfalls (overwriting existing headers, field mapping mismatches, race conditions with async profile loading) and 5 additional pitfalls around form state management and user expectations. The recommended implementation approach uses the existing getProfile() service with a simple mapping function in the toInitialDraft() transformation.

## Key Findings

### Recommended Stack

**No new stack additions required.** The existing tech stack provides all necessary capabilities:

- **React 19** — UI framework for form handling
- **Redux Toolkit** — Manages draft state in resume builder
- **Material UI 7** — ContactHeaderStep uses MUI TextField
- **React Hook Form** — Already used in ProfilePage
- **getProfile() service** — Existing endpoint at /users/me (client/src/services/profile.ts)

Core technologies: React 19, Redux Toolkit, Material UI 7, React Hook Form, NestJS 11 backend

### Expected Features

**Must have (table stakes):**
- Fetch profile data via API — Already exists at /users/me
- Pre-populate header on new resume — Core value proposition
- Edit pre-filled data — Already works via ContactHeaderStep
- Handle missing profile fields gracefully — Default to empty strings
- Combine city + state for location — Format as "City, State"

**Should have (competitive):**
- "Populated from profile" indicator — Builds trust, shows data source
- Manual "Sync from Profile" button for existing resumes

**Defer (v2+):**
- Profile change propagation to existing resumes — Breaks per-resume customization
- Bulk sync across multiple resumes — Rare use case

### Architecture Approach

The integration point is in `BuildResumeWorkflow.tsx` where `toInitialDraft()` transforms profile data into `ResumeBuilderHeader` format.

**Major components:**
1. **BuildResumeWorkflow** — Orchestrates resume building, initializes draft
2. **toInitialDraft()** — Transforms Resume + Profile into ResumeBuilderDraft (modify to accept profile)
3. **ContactHeaderStep** — Renders header form fields (no changes needed)
4. **getProfile()** — Existing profile fetching service

### Critical Pitfalls

1. **Overwriting Existing Resume Header Data** — Only auto-populate NEW resumes, check for existing data first
2. **Field Mapping Mismatches** — Create explicit mapper function with transformation logic (especially city+state to location)
3. **Race Condition with Async Profile Loading** — Use loading state to prevent form interaction until profile data is available
4. **Form Values Override Confusion** — Use reset() with keepDirtyValues, not defaultValues, to avoid overwriting user edits
5. **Breaking Per-Resume Customization** — Do NOT auto-update existing resumes when profile changes

## Implications for Roadmap

Based on research, this feature is straightforward enough to implement in a single phase with well-understood patterns.

### Phase 1: Profile Header Auto-Population
**Rationale:** This is a contained integration task with clear scope—no need to split. All dependencies already exist.
**Delivers:** Resume builder header pre-populates from user profile on new resume creation
**Addresses:** Fetch profile (existing), pre-populate new resume, edit pre-filled data, handle missing fields
**Avoids:** Pitfall #1 (overwriting) — only populates for NEW resumes, preserves existing headers

### Phase 2: UI Enhancements (Post-Launch)
**Rationale:** Trust-building features can be added after core functionality validates
**Delivers:** "Populated from profile" indicator, manual sync button for existing resumes

### Phase Ordering Rationale

- **Single-phase core implementation:** The feature is well-contained with clear integration points in BuildResumeWorkflow.tsx
- **Existing pattern reuse:** ProfilePage.tsx already demonstrates the exact fetch-and-map pattern needed
- **Avoids all critical pitfalls by design:** Only populates for new resumes, preserves existing headers

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 2 (UI Enhancements):** May need UX research on best indicator placement and copy

Phases with standard patterns (skip research-phase):
- **Phase 1 (Core):** Well-documented patterns from ProfilePage, clear integration points

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Confirmed no new dependencies needed; existing services work |
| Features | HIGH | Clear requirements based on existing codebase patterns |
| Architecture | HIGH | Detailed integration points identified in existing components |
| Pitfalls | MEDIUM | Based on documented form library behavior + UX patterns; web search had technical issues |

**Overall confidence:** HIGH

### Gaps to Address

- **Confidence in edge cases:** While the mapping logic is clear, testing with real users would validate edge cases (partial profile data, unusual location formats)
- **No "profile changed" notification needed:** Research concluded this adds noise without value—existing behavior is correct

## Sources

### Primary (HIGH confidence)
- client/src/services/profile.ts — getProfile endpoint exists
- client/src/pages/ProfilePage.tsx — Existing pattern to reuse
- BuildResumeWorkflow.tsx — Integration point identified
- ContactHeaderStep.tsx — Header form component

### Secondary (MEDIUM confidence)
- React Hook Form documentation — defaultValues vs values behavior
- Redux Toolkit Query — Caching and refetch strategies

### Tertiary (LOW confidence)
- General form UX best practices — Empty state handling, data ownership clarity

---
*Research completed: 2026-03-16*
*Ready for roadmap: yes*