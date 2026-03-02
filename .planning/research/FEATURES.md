# Feature Research

**Domain:** Resume Builder - Work History Selection (v2.1 Integration)
**Researched:** 2026-03-02
**Confidence:** MEDIUM

*Note: Web search tools were unavailable during research. Findings are based on existing codebase analysis (Resume Builder, Work History, Job-Bullet Association) and knowledge of resume builder UX patterns. Validation with user research recommended.*

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Select Work History entries to include in resume | Users choose which jobs appear on each resume version | MEDIUM | Checkbox/list UI in Resume Builder; reuses existing Work History CRUD from v2.0 |
| Select bullets per selected job | Not all bullets from a job are relevant to every resume | MEDIUM | Uses existing Job-Bullet Association; user selects subset of linked bullets |
| Show job details in resume (company, title, dates, location) | Standard resume formatting required | LOW | Display in PDF; format dates consistently using Work History data |
| Reorder selected jobs | Chronological or relevance-based ordering | MEDIUM | Reuse existing drag-drop pattern from Resume Builder sections |
| Toggle job visibility per resume | Same as section visibility toggles | LOW | Reuse existing visibility toggle pattern; hide jobs without deselecting |
| Render Work History in PDF output | Final resume must include selected jobs with details | MEDIUM | New WorkHistory section type in ResumePDF; existing component needs enhancement |

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required, but valuable.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Pre-select bullets when target job selected | Saves time tailoring resumes to specific roles | MEDIUM | Use existing Job-Bullet Association; auto-populate bullets linked to selected job |
| Show match score/coverage for selected bullets | Data-driven resume improvement | HIGH | Reuses JD keyword matching from existing JD Parser |
| Date overlap warning in resume preview | Helps users avoid resume gaps or redundancy | LOW | Leverage existing date overlap validation from Work History v2.0 |
| Suggested bullets based on job description keywords | AI-light recommendation without AI generation | HIGH | Keyword matching between JD and bullet content |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Auto-generate work history from bullets | Saves data entry time | Destroys structure; cannot render job headers properly without Work History model | Keep Work History as master data, bullets as content items |
| Import Work History during resume build | Convenience at point of need | Duplicates import flow; better in dedicated Work History section | Keep existing import in Work History management |
| Manual date entry in Resume Builder | Per-resume granular control | Duplicates Work History dates, creates data inconsistency | Always source dates from Work History model |
| Multiple simultaneous job selections for same bullet | Perceived flexibility | Creates confusion about which job a bullet represents | Many-to-many relationship exists but UI must be clear |

## Feature Dependencies

```
[Work History CRUD - EXISTS v2.0]
    └──enhanced by──> [Select Work History entries in Resume Builder]
                          └──requires──> [Job-Bullet Association - EXISTS v2.0]

[Select bullets per job entry]
    └──requires──> [Select Work History entries in Resume Builder]
    └──requires──> [getBulletsByWorkHistory API - EXISTS]

[Render Work History in PDF]
    └──requires──> [Select Work History entries in Resume Builder]
    └──requires──> [Select bullets per job entry]

[Reorder selected jobs]
    └──requires──> [Select Work History entries in Resume Builder]

[Toggle job visibility]
    └──requires──> [Select Work History entries in Resume Builder]
```

### Dependency Notes

- **Work History CRUD is already built (v2.0)** — Foundation feature; entries exist in database
- **Job-Bullet Association is already built (v2.0)** — Bullets linked to work history via many-to-many relationship
- **Existing Resume Builder patterns** — Section reordering and visibility toggles exist; Work History becomes another section type with nested bullet selection
- **Resume model needs extension** — Currently stores `selectedBullets: string[]` and `sections: {title, bulletIds, visible}[]`; needs to store selected Work History IDs and per-job bullet selections

## MVP Definition

### Launch With (v2.1)

Minimum viable product — Work History integrated into Resume Builder.

- [x] Work History CRUD (v2.0) — Already built
- [x] Job-Bullet Association (v2.0) — Already built
- [ ] Work History selection UI in Resume Builder — Checkbox list of user's work history entries
- [ ] Bullet selection per work history entry — Expand job row, show linked bullets, checkbox subset
- [ ] WorkHistory section in PDF output — Render company, title, dates, location with selected bullets
- [ ] Job reordering (drag-drop) — Reuse dnd-kit pattern from existing sections
- [ ] Job visibility toggle — Reuse visibility toggle pattern from sections

### Add After Validation (v2.x)

Features to add once core is working.

- [ ] Pre-select bullets when target job selected — Auto-populate from Job-Bullet Association
- [ ] Coverage score display in resume builder — Show JD match percentage using existing JD Parser
- [ ] Date overlap warning in resume preview — Visual indicator for gaps

### Future Consideration (v3+)

Features to defer until product-market fit is established.

- [ ] Suggested bullets based on JD keywords — Enhanced keyword matching
- [ ] Multiple PDF templates with different Work History layouts — Template system
- [ ] Work History suggestions from resume content analysis — Advanced feature

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Work History selection UI | HIGH | MEDIUM | P1 |
| Bullet selection per job | HIGH | MEDIUM | P1 |
| Work History PDF rendering | HIGH | MEDIUM | P1 |
| Job reordering (drag-drop) | MEDIUM | MEDIUM | P1 |
| Job visibility toggle | MEDIUM | LOW | P1 |
| Pre-select bullets for target job | MEDIUM | MEDIUM | P2 |
| Coverage score display | MEDIUM | HIGH | P2 |
| Date overlap warning | LOW | LOW | P3 |

**Priority key:**
- P1: Must have for v2.1 launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

## Typical User Flow: Work History Selection in Resume Builders

Based on industry patterns and existing Resume Hub architecture:

### Expected Flow

1. **User opens Resume Builder** (existing)
   - Creates new resume or edits existing
   - Selects target job (optional, existing)

2. **User adds Work History section**
   - New "Experience" or "Work History" section appears in sections list
   - User clicks to expand/configure

3. **User selects work history entries to include**
   - Checkbox list shows all Work History entries (from v2.0 CRUD)
   - Each row shows: company, title, date range
   - User checks/unchecks entries to include

4. **User selects bullets per included job**
   - Expand a job entry to see linked bullets (from Job-Bullet Association)
   - Checkbox list of bullets user previously linked to this job
   - User selects subset relevant to this resume version

5. **User reorders jobs (optional)**
   - Drag-drop to change order
   - Or arrow buttons (existing pattern)

6. **User toggles visibility (optional)**
   - Hide jobs without deselecting

7. **User previews/exports PDF**
   - Work History renders with job headers and selected bullets

### UI Pattern Comparison

| Platform | Selection Pattern | Bullet Selection | Reordering |
|----------|-------------------|------------------|------------|
| Resume.io | Expandable cards with checkbox | Inline, expand to show | Drag-drop |
| LiveCareer | Step wizard | Separate step | Automatic chronological |
| Enhancv | Card-based with checkbox | Inline card selection | Drag-drop |
| **Resume Hub (proposed)** | Checkbox list + expand | Expand row, checkbox subset | Drag-drop (reuse existing) |

### Key Design Decision

**Master Data vs. Per-Resume Entry:**
- Some resume builders create new work history entries per resume (duplication)
- Resume Hub uses existing Work History as master data, selects in resume builder (no duplication)
- This is a differentiator but requires clear UI to avoid confusion

## Sources

- Existing codebase analysis:
  - `/client/src/features/resumes/components/ResumeBuilder.tsx` — Current resume builder pattern with sections
  - `/client/src/services/workHistory.ts` — Work History service and JBA functions
  - `/server/prisma/schema.prisma` — Resume and Work History models
- PROJECT.md — v2.1 milestone requirements
- Resume builder UX patterns (general knowledge)

---

*Feature research for: Work History Integration in Resume Builder (v2.1)*
*Researched: 2026-03-02*
