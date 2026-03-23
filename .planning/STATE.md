---
gsd_state_version: 1.0
milestone: v4.4
milestone_name: milestone
status: verifying
last_updated: "2026-03-23T15:10:00.000Z"
last_activity: 2026-03-23
status: completed
progress:
  total_phases: 12
  completed_phases: 11
  total_plans: 27
  completed_plans: 27
---

# Project State: Resume Hub

## Project Reference

- **Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.
- **Current Focus:** Phase 129 planning after Phase 128 builder-integrated cover-letter delivery

## Current Position

Milestone: v4.4 (Cover Letter Templates) — ACTIVE
Phase: 130 (cover-letter-formatting-and-styling-and-contents) — COMPLETE
Plan: 2 of 2

## Performance Metrics

- **Velocity:** 1 plan / 8 min (v3.10 baseline)
- **Quality:** 100% requirements verified in v4.3
- **Last Milestone:** v4.3 Template Variety (shipped 2026-03-21)

## Last Milestone: v4.4

**Status:** Phase complete — ready for verification
**Phases:** 120, 121, 122, 123, 124, 125, 126 (7 phases)

| Phase | Focus | Requirements |
|-------|-------|--------------|
| 115 | Two-Column Template | TPL-14, TPL-15, TPL-16 |
| 116 | Executive Template | TPL-17, TPL-18, TPL-19 |
| 117 | Bold Template | TPL-20, TPL-21, TPL-22 |
| 118 | Integration | TPL-23, TPL-24, TPL-25, TPL-26 |
| Phase 120 P01 | 5 | 4 tasks | 5 files |
| Phase 121 P01 | 47 | 2 tasks | 2 files |
| Phase 121 P02 | 1 | 2 tasks | 2 files |
| Phase 121 P03 | 330 | 3 tasks | 4 files |
| Phase 122 P01 | 3 | 4 tasks | 6 files |
| Phase 122 P122-02 | 220 | 2 tasks | 2 files |
| Phase 127 P01 | 180 | 5 tasks | 5 files |
| Phase 127 P03 | 211 | 2 tasks | 4 files |
| Phase 127 P04 | ~2 | 2 tasks | 4 files |
| Phase 127 P05 | ~3 | 2 tasks | 4 files |
| Phase 127 P06 | ~2 | 2 tasks | 4 files |
| Phase 127 P07 | 5min | 2 tasks | 4 files |
| Phase 127 P08 | ~15min | 4 tasks | 5 files |
| Phase 125 P01 | 380 | 3 tasks | 5 files | ✓ 100% |
| Phase 126 P01 | 997 | 5 tasks | 6 files |
| Phase 129 P01 | 6 min | 4 tasks | 9 files |
| Phase 129 P02 | 4 min | 3 tasks | 3 files |
| Phase 130 P01 | 100s | 4 tasks | 6 files |
| Phase 130 P02 | 2 | 3 tasks | 2 files |

## Current Milestone: v4.4

**Status:** Roadmap created (revised - split into 7 phases)
**Phases:** 120, 121, 122, 123, 124, 125, 126 (7 phases)

| Phase | Focus | Requirements |
|-------|-------|--------------|
| 120 | Data Model & Backend CRUD | CL-01, CL-02, CL-03, CL-04, CL-06, APP-01 |
| 121 | Template Library UI | CL-01, CL-02, CL-03, CL-04, CL-06 |
| 122 | Application Integration | APP-02, APP-03, APP-04 |
| 123 | Clone Feature | CL-05 |
| 124 | Personalization Engine | PER-01, PER-02, PER-03 |
| 125 | Preview | PER-04, PER-05 |
| 126 | PDF Generation | PDF-01, PDF-02, PDF-03 |

## Accumulated Context

### Decisions

- [v4.4]: Cover letter templates use structured blocks (salutation, opening, body[], closing, signature) not plain text
- [v4.4]: Application model extends with optional coverLetterId (mirrors resumeId pattern)
- [v4.4]: Placeholders use double-brace syntax: {{company}}, {{jobTitle}}, {{hiringManager}}
- [v4.4]: PDF uses same design tokens as paired resume for visual consistency
- [v4.4]: Mandatory preview before PDF generation prevents personalization failures
- [v4.4]: Roadmap revised to 7 phases per user feedback (split from 4 phases)
- [v4.3]: Two-Column template verified ATS-compliant: flexbox layout, no tables, semantic HTML
- [v4.3]: Bold template uses 12px full-height left accent bar, single-column layout
- [v4.3]: Executive template with centered header, full-width accent line, formal serif name
- [Phase 120]: CoverLetterTemplate content stored as JSON with structured blocks (salutation, opening, body, closing, signature)
- [Phase 120]: Category is open string field (not enum) for flexibility
- [Phase 120]: Template names NOT unique per user per D-06
- [Phase 122]: Cover letter dropdown uses 'Category: Template Name' format for clear identification
- [Phase 123]: Clone creates new template via API call, then opens pre-filled create dialog (not edit dialog)
- [Phase 123]: isCloning flag changes dialog title to Create Template and button to Create
- [Phase 123]: (Copy) suffix added by backend service, not frontend
- [Phase 127]: Classic template migrated to per-template folder structure with definition.ts co-located
- [Phase 127]: Modern template migrated with themeColor #2563eb, same per-template folder pattern
- [Phase 127]: Minimal template migrated with themeColor #9a3412, same per-template folder pattern
- [Phase 127]: TwoColumn template migrated with themeColor #7c3aed, same per-template folder pattern
- [Phase 127]: Bold template migrated with themeColor #dc2626, same per-template folder pattern
- [Phase 127]: Executive template migrated with themeColor #1e3a5f, same per-template folder pattern
- [Phase 127 P08]: Legacy flat template files deleted, templateRegistry updated to import from per-template folders
- [Phase 125]: Cover letter preview uses substitutePlaceholders from Phase 124, highlights unfilled placeholders in red, shows validation error, Download PDF stubbed for Phase 126
- [Phase 126]: downloadCoverLetterPDF.tsx uses .tsx extension for JSX support
- [Phase 126]: Paired resume styling (themeColor, fontFamily) fetched via getResume(application.resumeId)
- [Phase 126]: senderName defaults to application.job.company if resume.headerDisplayName not set
- [Phase 128]: Build Resume owns optional cover-letter draft state and inserts a dedicated cover-letter step before review/export
- [Phase 128]: Builder cover-letter guidance is job-linked and non-generative; saving from the builder creates a new template instead of mutating the source
- [Phase 130]: Cover letter font family is independent from resume font (per-plan truth)

### Roadmap Evolution

- Phase 130 added: cover letter formatting and styling and contents
- Phase 129 added: ai assistance for cover letters in build resume flow
- Phase 128 added: cover letter integration into build resume flow (split from original scope — AI assistance moved to Phase 129)
- Phase 127 added: opportunity to refactor the tempalte for resume feature and make it more seamless to add new templates in the future
- Phase 128 completed: cover letter integration into build resume flow
- v4.4 extended beyond the original 120-126 roadmap with builder integration follow-up phases 128 and 129
- v4.3 completed: Template Variety (Phases 115, 116, 117, 118)
- v4.2 completed: Template Experience (Phases 110, 111, 112, 113, 114)
- v4.1 completed: Legal Pages + Password Reset (Phases 106, 107-109, 01)

### Todos & Blockers

- None

### Quick Tasks Completed

| # | Description | Date | Commit |
|---|-------------|------|--------|
| 34 | when I click on tailor resume, it just takes me back to the home page | 2026-03-19 | 89711375 |
| 35 | investigate experience reference in organize section | 2026-03-19 | |
| 36 | remove unused Experience section from resume builder | 2026-03-19 | |
| 37 | Work History should be defaulted to the top of the sections | 2026-03-19 | 05da34ef |
| 38 | Add Inter, Source Sans 3, and Lora to allowed font families | 2026-03-19 | 83c04ae5 |
| 39 | add zoom-in affordance to thumbnail | 2026-03-20 | 99579e4c |
| 40 | Add Montserrat to allowed font families | 2026-03-20 | b6697e0d |
| 41 | Fix stale closure in OrganizeSectionsStep | 2026-03-20 | b82147f0 |
| 42 | Fix font dropdown to show all 7 fonts | 2026-03-20 | 1b95fe28 |
| 43 | Fix duplicate work history section in organize step | 2026-03-20 | 48d39df5 |
| 44 | fix all failing tests on the client | 2026-03-20 | 21a1d58f |
| 45 | fix all type errors in project client | 2026-03-20 | 1d2f3a96 |
| 46 | fix typescript type error in bullet char | 2026-03-20 | aea65765 |
| 47 | the resume preview keeps refreshing/flickering | 2026-03-21 | 5fd3cd3f |
| 48 | Add Cover Letter Templates link to Dashboard | 2026-03-22 | d49657b9 |
| 49 | Fix kanban application click not prefilling job info | 2026-03-22 | 092ea7d0 |
| 50 | my front end is hitting this endpoint every few seconds in the build resume tab | 2026-03-23 | 7adf4254 |
| 51 | Add Download Cover Letter button to Review & Export step | 2026-03-23 | efda7624 |

## Session Continuity

- **Last Action:** Quick task 51 — Added Download Cover Letter button to Review & Export step
- **Last activity:** 2026-03-23
- **Next Step:** Plan and execute Phase 129 if AI-assisted cover-letter help is still desired
