# Project Research Summary

**Project:** Resume Hub v2.1 - Work History Integration
**Domain:** Resume Builder + Job Tracker SaaS
**Researched:** 2026-03-02
**Confidence:** MEDIUM

## Executive Summary

This research addresses integrating Work History selection (built in v2.0) into the Resume Builder feature. The core challenge is that the existing Resume model stores sections as flat bullet arrays, while Work History requires a hierarchical structure (company > title > dates > bullets per job). The existing technology stack fully supports this integration with no new npm packages required. The WorkHistory model, service, and API endpoints already exist from v2.0. The key risks are data structure migration, orphaned references when Work History entries are deleted, and ensuring PDF rendering handles the new hierarchical format correctly. The recommended approach is to extend the Resume section schema to support both flat bullet sections and Work History entries, integrate the existing WorkHistory API into ResumeBuilder, and update ResumePDF to render the new structure.

## Key Findings

### Recommended Stack

**No new packages needed** — The existing stack fully supports the Work History integration.

**Core technologies already in place:**
- **WorkHistory model** (Prisma) — Already exists with bullets relation (many-to-many)
- **WorkHistory service** — Already provides `getWorkHistoryList()` and `getBulletsByWorkHistory()`
- **ResumeBuilder pattern** — Existing sections UI (Projects, Skills, Education) to follow
- **ResumePDF** — Uses @react-pdf/renderer, follows same pattern for new section
- **MUI components** — Card, Checkbox, List already used for section selectors
- **dnd-kit** — Already installed for drag-drop reordering

### Expected Features

**Must have (table stakes) — v2.1 MVP:**
- Work History selection UI in Resume Builder — Checkbox list of user's work history entries
- Bullet selection per work history entry — Expand job row, show linked bullets, checkbox subset
- WorkHistory section in PDF output — Render company, title, dates, location with selected bullets
- Job reordering (drag-drop) — Reuse dnd-kit pattern from existing sections
- Job visibility toggle — Reuse visibility toggle pattern

**Should have (differentiators) — v2.x:**
- Pre-select bullets when target job selected — Auto-populate from Job-Bullet Association
- Coverage score display in resume builder — Show JD match percentage using existing JD Parser
- Date overlap warning in resume preview — Visual indicator for gaps

**Defer (v3+):**
- Suggested bullets based on JD keywords — Enhanced keyword matching
- Multiple PDF templates with different Work History layouts

### Architecture Approach

The integration requires extending the Resume section data model to support two section types:

1. **ResumeBuilder.tsx** — Add WorkHistory fetching (follow Projects/Skills pattern)
2. **Resume section schema** — Extend from flat `{ title, bulletIds }` to `{ type: 'bullets' | 'workHistory', title, entries: { workHistoryId, bulletIds }[] }`
3. **ResumePDF.tsx** — Add WorkHistory section rendering with job headers and nested bullets

**Major components:**
1. **ResumeBuilder** — Fetches work history, provides selection UI, manages section state
2. **Resume section data** — Extended JSON structure supporting both bullet and workHistory types
3. **ResumePDF** — Renders hierarchical Work History with company, title, dates, bullets

### Critical Pitfalls

1. **Section Data Structure Mismatch** — Current flat `{ title, bulletIds }` cannot represent Work History entries. Prevention: Define new section structure with `type` field before implementation.

2. **Orphaned Resume References After Delete** — When WorkHistory is deleted, resumes still reference the old ID. Prevention: Use soft delete, add validation on resume load, show warning dialog before delete.

3. **Bullet Selection UX Confusion** — Users confused between global bullet library selection and job-linked bullets. Prevention: Unified selection UI grouped by job, disable auto-distribution when Work History section enabled.

4. **PDF Rendering for Hierarchical Work History** — Current PDF iterates flat bullet arrays. Prevention: Add Work History rendering logic to ResumePDF with company/date headers before jobs have bullets.

5. **Backward Compatibility** — Old resumes lack `type` field. Prevention: Add migration logic with default `type: 'bullets'` for existing data.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Schema & Data Model
**Rationale:** Foundation work must come first — all subsequent phases depend on correct data structure
**Delivers:** Extended Resume section schema supporting Work History, migration logic for existing resumes
**Addresses:** Pitfall 1 (data structure), Pitfall 5 (backward compatibility)
**Avoids:** Schema changes late in development

### Phase 2: API Integration & Core UI
**Rationale:** Need WorkHistory data flowing into ResumeBuilder before building the selection UI
**Delivers:** WorkHistory API hook integrated, selection UI component, basic bullet selection
**Addresses:** Pitfall 6 (API not integrated), Table stakes features
**Uses:** Existing workHistory.ts service

### Phase 3: PDF Rendering & Preview
**Rationale:** PDF output is the core deliverable — must render correctly before full integration
**Delivers:** WorkHistory section in ResumePDF, ResumePreview matches PDF output
**Addresses:** Pitfall 4 (PDF rendering), Pitfall 7 (preview mismatch)
**Uses:** @react-pdf/renderer, existing section rendering patterns

### Phase 4: Delete Handling & Polish
**Rationale:** Data integrity must be addressed before release
**Delivers:** Soft delete for WorkHistory, orphaned reference cleanup, warning dialogs
**Addresses:** Pitfall 2 (orphaned references)
**Avoids:** User data loss in production

### Phase Ordering Rationale

- **Schema first** because data model changes affect every other component
- **API/UI second** because selection UI cannot work without data
- **PDF third** because export is the core value proposition
- **Delete handling last** because it can use soft validation initially

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 1:** Schema migration — edge cases in JSON transformation need validation
- **Phase 3:** PDF styling — need to ensure Work History renders attractively with existing styles

Phases with standard patterns (skip research):
- **Phase 2:** UI patterns already established in ResumeBuilder for other sections

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Existing codebase analysis, no new packages needed |
| Features | HIGH | Based on existing codebase and FEATURES.md research |
| Architecture | MEDIUM | Data structure changes well understood, migration path needs validation |
| Pitfalls | MEDIUM | Based on codebase analysis, web search was unavailable |

**Overall confidence:** MEDIUM

### Gaps to Address

- **Migration validation:** JSON schema transformation edge cases need testing during Phase 1
- **UX research:** Bullet selection confusion (Pitfall 3) needs user testing to validate solution
- **PDF styling:** Visual design for Work History section needs design input during Phase 3

## Sources

### Primary (HIGH confidence)
- Existing codebase analysis — ResumeBuilder.tsx, ResumePDF.tsx, schema.prisma
- STACK.md — Technology verification
- FEATURES.md — Feature prioritization and user flow analysis

### Secondary (MEDIUM confidence)
- PITFALLS.md — Identified risks from codebase analysis

### Tertiary (LOW confidence)
- Resume builder UX patterns (general knowledge) — Web search unavailable during research

---

*Research completed: 2026-03-02*
*Ready for roadmap: yes*
