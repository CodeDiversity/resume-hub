# Roadmap: Resume Hub v2.3 Job Analysis & Keyword Matching

## Milestone

- **v2.3 Job Analysis & Keyword Matching** — Phases 34-38 (extended)

## Phases

- [x] **Phase 34: Keyword Extraction & Highlighting** - Implement deterministic keyword extraction from JDs with inline highlighting.
- [x] **Phase 35: Match Analysis & Scoring** - Compare extracted keywords to user library and calculate weighted match score.
- [x] **Phase 36: Intelligent Content Gap Analysis** - Surface existing bullets/skills from library that match missing JD keywords.
- [x] **Phase 37: Resume Integration & Tailoring** - Enable one-click addition of suggested content to active resume builds.
- [ ] **Phase 38: Tailoring Workflow Hardening** - Resolve UX gaps in content creation and redirection from tailoring insights.

## Phase Details

### Phase 34: Keyword Extraction & Highlighting
**Goal**: User sees which keywords are present and missing in a job description.
**Depends on**: Nothing (start of milestone)
**Requirements**: ANALYSIS-01, ANALYSIS-04
**Success Criteria** (what must be TRUE):
1. User can paste a JD and immediately see tech/soft skills extracted without AI assistance.
2. User sees extracted keywords highlighted inline within the original JD text.
3. Extracted keywords are persisted when a JD is saved as a Job application.
**Plans**: 2 plans

### Phase 35: Match Analysis & Scoring
**Goal**: User understands their match quality with a specific job via weighted scoring.
**Depends on**: Phase 34
**Requirements**: ANALYSIS-02, ANALYSIS-03, SUGGEST-03
**Success Criteria** (what must be TRUE):
1. User can view a "Matched" vs "Missing" side-by-side list of keywords for any JD.
2. User sees an overall match percentage for their profile against the job.
3. Match score correctly gives higher weight to keywords found in Work History vs those found only in Skills.
**Plans**: 1 plan
- [x] 35-01-PLAN.md — Implement source-weighted scoring and Gauge visualization.

### Phase 36: Intelligent Content Gap Analysis
**Goal**: User sees actionable items from their library to close keyword gaps.
**Depends on**: Phase 35
**Requirements**: SUGGEST-01, SUGGEST-02, SUGGEST-04
**Success Criteria** (what must be TRUE):
1. User sees library bullets that match missing JD keywords.
2. User sees library skills that match missing JD keywords.
3. User receives a prioritized checklist of actions (e.g., "Add skill X", "Add bullet Y") to close gaps.
**Plans**: 1 plan
- [x] 36-01-PLAN.md — Implement Intelligent Content Gap Analysis

### Phase 37: Resume Integration & Tailoring
**Goal**: User can quickly apply gap-closing content to their resume build.
**Depends on**: Phase 36
**Requirements**: SUGGEST-05
**Success Criteria** (what must be TRUE):
1. User can add suggested library items (bullets/skills) to their active resume build with a single click.
2. Added items immediately update the Resume Preview and match score.
3. User can remove added suggestions before finalizing the resume.
**Plans**: 3 plans
- [x] 37-01-PLAN.md — Update Resume Builder Selections and Hook
- [x] 37-02-PLAN.md — Create and Integrate TailoringPanel
- [x] 37-03-PLAN.md — Update Resume Render Model and PDF Rendering

### Phase 38: Tailoring Workflow Hardening
**Goal**: Close identified gaps in the tailoring UX, specifically around content creation.
**Depends on**: Phase 37
**Success Criteria** (what must be TRUE):
1. User can choose between "Add as Bullet" or "Add as Skill" for content gaps in TailoringPanel.
2. User can trigger inline Skill creation from within the Resume Builder.
3. "Create Content" suggestions in JobAnalysisView correctly redirect and trigger creation dialogs.
4. Redirection from JobAnalysisView supports pre-filling keyword data for new items.
**Plans**: TBD

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 34. Keyword Extraction & Highlighting | 2/2 | Completed | 2026-03-03 |
| 35. Match Analysis & Scoring | 1/1 | Completed | 2026-03-04 |
| 36. Intelligent Content Gap Analysis | 1/1 | Completed | 2026-03-04 |
| 37. Resume Integration & Tailoring | 3/3 | Completed | 2026-03-04 |
| 38. Tailoring Workflow Hardening | 1/1 | Completed | 2026-03-04 |

---

*Last updated: 2026-03-04 after Phase 38 completion*
