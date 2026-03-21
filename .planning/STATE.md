---
gsd_state_version: 1.0
milestone: v4.4
milestone_name: Cover Letters
status: defining_requirements
last_updated: "2026-03-21T20:46:00.000Z"
last_activity: 2026-03-21
progress:
  total_phases: 0
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
---

# Project State: Resume Hub

## Project Reference

- **Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.
- **Current Focus:** Defining requirements for v4.4 Cover Letters

## Current Position

Phase: 119.1
Plan: Not started

## Performance Metrics

- **Velocity:** 1 plan / 8 min (v3.10 baseline)
- **Quality:** 100% requirements verified in v4.2
- **Last Milestone:** v4.2 Template Experience (shipped 2026-03-20)

## Last Milestone: v4.3

**Status:** 4.3 milestone complete
**Phases:** 115, 116, 117, 118 (4 phases, 13 plans)

| Phase | Focus | Requirements |
|-------|-------|--------------|
| 115 | Two-Column Template | TPL-14, TPL-15, TPL-16 |
| 116 | Executive Template | TPL-17, TPL-18, TPL-19 |
| 117 | Bold Template | TPL-20, TPL-21, TPL-22 |
| 118 | Integration | TPL-23, TPL-24, TPL-25, TPL-26 |
| Phase 115 P1 | 5 | 1 tasks | 1 files |
| Phase 115 P115-02 | 2 | 1 tasks | 1 files |
| Phase 115 P115-03 | 2 | 2 tasks | 1 files |
| Phase 117 P03 | 5 | 2 tasks | 1 files |
| Phase 118 P118-01 | 2 | 3 tasks | 3 files |
| Phase 118 P118-02 | 3 | 2 tasks | 3 files |
| Phase 119 P119-01 | 3 | 1 tasks | 1 files |
| Phase 119.1 P01 | 60 | 1 tasks | 1 files |

## Previous Milestone: v4.2

**Shipped:** 2026-03-20
**Phases:** 110, 111, 112, 113, 114 (5 phases, 8 plans)

### Accomplishments

- Modern template visual refinement: clean typography header, accent underlines
- Visual template picker with actual HTML previews and lazy loading
- Template customization: 7 fonts, section reordering, auto-save persistence
- BuildResumeWorkflow refactor: 17 functions extracted, dialog hooks created
- ESLint sensible rules: warn-level config with exit code 0

### Known Gaps

- react-hooks/static-components warnings in TemplatePreview.tsx (cosmetic tech debt)

## Accumulated Context

### Decisions

- [v4.2]: Phase 110 focuses on modern template visual refinement only (TPL-01)
- [v4.2]: Phase 111 focuses on visual template picker (TPL-02)
- [v4.2]: Phase 112 combines font selection, section reordering, and persistence (TPL-03, TPL-04, TPL-05)
- [Phase 113]: Extracted 17 pure functions to workflowUtils.ts, only directly-used functions (toInitialDraft, merge*) imported due to ESLint unused-vars limitation
- [Phase 113-02]: useBulletDialog accepts initialTags parameter to correctly initialize from initialUrlParams.autoCreate="bullet" logic, since useBuilderUrlSync must be called before useBulletDialog
- [Phase 113-03]: Extracted AI rewrite dialog state to useAiRewriteDialog hook, returned setBulletOverride/editBulletOverride as pass-through props
- [Phase 111]: CSS transform scale(0.35) for thumbnail rendering, Intersection Observer for lazy loading
- [Phase 114]: Downgraded @typescript-eslint/require-await and no-floating-promises (require type info, not bug catchers)
- [Phase 114]: Downgraded react-hooks rules to warn to achieve exit code 0
- [Phase 110]: Completely redesigned header to use clean typography after user rejected initial outlined pills design
- [Phase 115]: Two-Column PDF template uses 30% sidebar with skills as pill badges, 70% main column for sections
- [Phase 115]: Two-Column templates verified ATS-compliant: flexbox layout, no tables, semantic HTML, logical reading order (TPL-16)
- [Phase 115]: Two-Column template ID 'two-column' registered in all template system locations (templateRegistry, templateDefinitions, htmlTemplateRegistry, TemplateId type)
- [Phase 117]: Bold template uses 12px full-height left accent bar via absolute positioning, single-column layout with left-aligned header (28px bold name, 14px themeColor title, 10px contact info). Bold section headers: 14px uppercase with letterSpacing 0.1, 4px left accent bar, #e5e7eb bottom border.
- [Phase 117]: Bold template registered as 'bold' ID in all template system locations (TPL-22)
- [Phase 117]: Bold template verified ATS-compliant: semantic HTML, single-column layout, no hidden content
- [Phase 119]: Created 116-VERIFICATION.md formal verification for Executive template (TPL-17, TPL-18, TPL-19) and all 3 templates registered (TPL-23)

### Roadmap Evolution

- v4.3 in progress: Template Variety (Phases 115-118, roadmap created)
- v4.2 completed: Template Experience (Phases 110, 111, 112, 113, 114)
- v4.1 completed: Legal Pages + Password Reset (Phases 106, 107-109, 01)
- v4.0 completed: One-Paste Job Import (Phases 102-105)

### Todos & Blockers

- None

### Quick Tasks Completed

| # | Description | Date | Commit | Directory |
|---|-------------|------|--------|-----------|
| 34 | when I click on tailor resume, it just takes me back to the home page. This is on the Jobs page | 2026-03-19 | 89711375 | [34-when-i-click-on-tailor-resume-it-just-ta](./quick/34-when-i-click-on-tailor-resume-it-just-ta/) |
| 35 | investigate experience reference in organize section | 2026-03-19 | | [35-investigate-experience-reference-in-orga](./quick/35-investigate-experience-reference-in-orga/) |
| 36 | remove unused Experience section from resume builder | 2026-03-19 | | [36-remove-unused-experience-section-from-re](./quick/36-remove-unused-experience-section-from-re/) |
| 37 | Work History should be defaulted to the top of the sections in the Organize sections | 2026-03-19 | 05da34ef | [37-work-history-should-be-defaulted-to-the-](./quick/37-work-history-should-be-defaulted-to-the-/) |
| 38 | Add Inter, Source Sans 3, and Lora to allowed font families | 2026-03-19 | 83c04ae5 | [38-add-a-few-more-fonts-for-resume-templa](./quick/38-add-a-few-more-fonts-for-resume-template/) |
| 39 | On the choose template needs to be a big - add zoom-in affordance to thumbnail | 2026-03-20 | 99579e4c | [39-on-the-choose-template-needs-to-be-a-big](./quick/39-on-the-choose-template-needs-to-be-a-big/) |
| 40 | Add Montserrat to allowed font families | 2026-03-20 | b6697e0d | [40-add-a-few-more-fonts-for-resume-templa](./quick/40-add-a-few-more-fonts-for-resume-template/) |
| 41 | Fix stale closure in OrganizeSectionsStep handleWorkHistorySelectionChange | 2026-03-20 | b82147f0 | [41-investigate-duplicate-work-history-secti](./quick/41-investigate-duplicate-work-history-secti/) |
| 42 | Fix font dropdown to show all 7 fonts | 2026-03-20 | 1b95fe28 | [42-i-only-see-four-fonts-in-dropdown-in-the](./quick/42-i-only-see-four-fonts-in-dropdown-in-the/) |
| 43 | Fix duplicate work history section in organize step | 2026-03-20 | 48d39df5 | [43-fix-duplicate-work-history-section-in-or](./quick/43-fix-duplicate-work-history-section-in-or/) |
| 44 | fix all failing tests on the client | 2026-03-20 | 21a1d58f | [44-fix-all-failing-tests-on-the-client](./quick/44-fix-all-failing-tests-on-the-client/) |
| 45 | fix all type errors in project client | 2026-03-20 | 1d2f3a96 | [45-fix-all-type-errors-in-project-client](./quick/45-fix-all-type-errors-in-project-client/) |
| 46 | fix typescript type error in bullet char | 2026-03-20 | aea65765 | [46-fix-typescript-type-error-in-bullet-char](./quick/46-fix-typescript-type-error-in-bullet-char/) |
| 47 | the resume preview keeps refreshing/flickering it seems | 2026-03-21 | 5fd3cd3f | [47-the-resume-preview-keeps-refreshing-flic](./quick/47-the-resume-preview-keeps-refreshing-flic/) |

## Session Continuity

- **Last Action:** v4.3 roadmap created with phases 115-118
- **Last activity:** 2026-03-21
- **Next Step:** Begin Phase 115 implementation (Two-Column Template)
| 2026-03-21 | fast | Fix ESLint warning: component creation during render in TemplatePreview.tsx | ✅ |
