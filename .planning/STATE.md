---
gsd_state_version: 1.0
milestone: v4.6
milestone_name: Streamlined Builder Flow
status: verifying
last_updated: "2026-03-27T20:49:07.615Z"
last_activity: 2026-03-27
progress:
  total_phases: 7
  completed_phases: 6
  total_plans: 16
  completed_plans: 13
---

# Project State: Resume Hub

## Project Reference

- **Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.
- **Current Focus:** Phase 142 — integration-polish

## Current Position

Phase: 142 (integration-polish) — EXECUTING
Plan: 1 of 1

## Performance Metrics

- **Velocity:** 1 plan / 8 min (v3.10 baseline)
- **Quality:** 100% requirements verified in v4.5
- **Last Milestone:** v4.5 AI Auto-Pilot Cover Letters (shipped 2026-03-24)

## Current Milestone: v4.6

**Status:** Phase complete — ready for verification
**Goal:** Reduce builder steps from 8 to 3 max
**Phases:** 7 (136-142)
**Requirements mapped:** 20/20

## Accumulated Context

### Decisions

- [v4.6]: Quick Setup is a pre-flight configurator, NOT a replacement for BuildResumeWorkflow
- [v4.6]: Quick Setup dispatches `setDraft(preconfiguredDraft)` and `setStep('review-export')`, then navigates to `/resumes/build`
- [v4.6]: No Advanced Mode escape hatch — user explicitly declined
- [v4.6]: No new npm packages — existing stack covers all requirements (react-hook-form, @dnd-kit, zod, Redux Toolkit, React Query)
- [v4.6]: Auto-organize applies standard resume order: Contact Header, Experience, Education, Skills, Projects
- [v4.6]: 30-second undo window after confirmation
- [v4.5]: Auto-pilot is explicit opt-in (user must trigger), not automatic on job selection
- [v4.5]: Smart bullet selection uses LLM-assisted ranking when AI flag ON, keyword matching when OFF
- [v4.5]: Edit-lock prevents auto-generation if user has manually edited content
- [v4.5]: Accept All blocked when any block has low confidence
- [v4.5]: Fabrication warnings highlight specific facts not in resume input
- [v4.5]: Ollama errors are explicit, not silent fallback
- [v4.4]: Cover letter templates use structured blocks (salutation, opening, body[], closing, signature) not plain text
- [v4.4]: Application model extends with optional coverLetterId (mirrors resumeId pattern)
- [v4.4]: Placeholders use double-brace syntax: {{company}}, {{jobTitle}}, {{hiringManager}}
- [v4.4]: PDF uses same design tokens as paired resume for visual consistency
- [v4.4]: Mandatory preview before PDF generation prevents personalization failures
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
- [Phase 131 P01]: generateDraft API wired to handleAutoPilot button in CoverLetterStep
- [Phase 131 P02]: Banner displays at top of content area after successful Auto-Pilot generation
- [Phase 131 P02]: Accept All applies generatedDraft to form and marks hasUserEdited=true
- [Phase 131 P02]: Edit dismisses banner but keeps draft for manual user review
- [Phase 131 P02]: Discard clears draft, overallConfidence, and banner (hasUserEdited preserved)
- [Phase 131 P03]: BlockHighlightWrapper wraps all 5 TextField blocks with isModified={showReviewBanner} and confidence={overallConfidence}
- [Phase 131 P03]: Body sections wrap entire Box (TextField + delete IconButton) inside BlockHighlightWrapper to keep delete action in highlighted region
- [Phase 131 P03]: showReviewBanner and overallConfidence plumbed from CoverLetterStep state to CoverLetterContentFields props
- [Phase 132]: Bullet selection failure is non-blocking - shows warning snackbar and proceeds with empty bullets
- [Phase 132]: LLM-assisted selection falls back to keyword match for Phase 132 (placeholder for future LLM wiring)
- [Phase 133]: Body uses single confidence for all paragraphs (per research decision)
- [Phase 133]: LLM self-assessment with fallback heuristics for per-block confidence
- [Phase 133]: Pass other blocks as context for tone consistency in regenerateBlock
- [Phase 135]: Ollama errors throw-instead-of-fallback: generateDraft, regenerateBlock, extractKeywords throw on Ollama failure. Errors propagate via NestJS exception filter to client HTTP errors.
- [Phase 134]: RegenerateBlockParams includes 'body' despite body being string[] - server handles via content: string | string[]
- [Phase 134]: Accept All low-confidence gate: hasLowConfidenceBlock computed from perBlockConfidence, button disabled when any block is 'low'
- [Phase 134]: Fabricated facts tracked per-block via fabricatedFactsByBlock: Record<BlockName, string[]>
- [Phase 136]: Used prisma db push instead of migrate dev due to database drift
- [Phase 136]: SmartDefaultsService 6 functions: saveLastUsedSelections, getLastUsedSelections, matchSkillsByKeywords, matchBulletsByKeywords, getDefaultBulletIds, getDefaultProjectIds
- [Phase 136]: min 2-char keyword token length prevents false positives from short tokens
- [Phase 136]: normalizeJobKeywords helper handles KeywordMatch[] | JsonValue | null uniformly at service entry
- [Phase 137 P01]: QuickSetupShell uses useResumeBuilderDraft(undefined) to avoid double-initialization
- [Phase 137 P01]: Resume name manual override persists after job selection cleared (only auto-populates, never overwrites)
- [Phase 137 P01]: Profile fetch wrapped in try/catch with empty header fallback and error Alert displayed
- [Phase 137 P01]: Quick Setup Shell shipped — 3 files, 6 tests, conditional rendering in BuildResumePage
- [Phase 138]: D-07: Toggle ON populates ALL items, not smart defaults (D-07 clarification for SkillsCard/ProjectsCard)
- [Phase 138]: Defensive checks added: draft.selections?.skillIds ?? [] and draft.selections?.projectIds ?? []
- [Phase 138]: D-05: Work History deselection uses Accordion pattern per WorkHistorySelector.tsx (without drag-and-drop)
- [Phase 138]: D-07: Toggle OFF sets empty array; toggle ON populates with all items; expand state does NOT affect draft
- [Phase 138]: D-02: Cover Letter toggle ON/OFF sets enabled; Auto-Pilot/Manual radio appears when toggle is ON
- [Phase 139]: ORG-01 tests verify DEFAULT_SECTIONS default order matches standard resume order: Work History, Education, Skills, Projects (Training excluded)
- [Phase 139]: ORG-03 test verifies drag handles exist on section cards using aria-label selector
- [Phase 139]: Standard resume order: Work History (0), Education (1), Skills (2), Projects (3) — matches common industry resume format
- [Phase 139]: Drag handles and Up/Down buttons coexist per D-09 (both interaction modes available)
- [Phase 140]: D-01: 300ms debounce on job selection change to avoid flicker
- [Phase 140]: D-05: Union merge strategy — last-used UNION keyword-matched, deduplicated
- [Phase 140]: D-13: Schema mismatch handled client-side — Job.keywords uses {text} not {keyword}
- [Phase 140]: D-02: Section header shows summary text (e.g., '4 of 8 skills match Python backend')
- [Phase 140]: D-03: Auto-selected chips use lighter background color (alpha 0.12 for chips, 0.08 for bullets)
- [Phase 140]: D-04: Tooltip on hover explains: 'Auto-selected based on job keywords — click X to remove'
- [Phase 140-smart-defaults-integration]: D-02: Section header shows summary text (e.g., '4 of 8 skills match Python backend') instead of just 'X selected' count
- [Phase 141]: BuilderState type wraps ResumeBuilderDraft + snapshot fields (quickSetupSnapshot, undoExpiresAt) — flat structure minimizes reducer changes
- [Phase 141]: setDraft preserves snapshot state when setting new draft by spreading action.payload and adding snapshot fields from current state
- [Phase 141]: isStreamlinedMode = resume === undefined gates WorkflowProgressRail visibility (D-14)
- [Phase 141]: STREAMLINED_STAGES is 3 steps: quick-setup, cover-letter, review-export — organize step bypassed per D-16
- [Phase 141]: handleStartBuilding opens modal instead of navigating (D-01)
- [Phase 141]: handleConfirm snapshots selections BEFORE dispatching configured draft (D-07)
- [Phase 141]: Undo countdown uses setInterval tick, auto-clear via setTimeout (D-12, D-13)

### Roadmap Evolution

- [v4.6]: Phase 142 added: Integration & Polish (draft initialization, Tailoring Panel, edge cases)
- [v4.6]: Phase 141 added: Review & Confirmation (confirmation summary, 30s undo, 3-step flow, contact pre-fill)
- [v4.6]: Phase 140 added: Smart Defaults Integration (job-keyword matching wired to content selection)
- [v4.6]: Phase 139 added: Auto-Organize (drag-and-drop section ordering)
- [v4.6]: Phase 138 added: Inline Deselection (toggle UI, collapsible sections, content selection)
- [v4.6]: Phase 137 added: Quick Setup Shell (route, basic form, Redux wiring)
- [v4.6]: Phase 137 P01 completed: Quick Setup Shell shipped 2026-03-25
- [v4.6]: Phase 136 added: Smart Defaults Engine (foundation: job-keyword matching, last-used storage)
- [v4.6]: Phase 136 completed: Smart Defaults Engine shipped 2026-03-25
- [v4.6]: v4.6 started: Streamlined Builder Flow
- Phase 135 added: error handling hardening (Ollama explicit errors)
- Phase 134 added: Accept All + fabrication prevention
- Phase 133 added: per-block review UI with confidence indicators
- Phase 132 added: resume bullets wiring with smart selection
- Phase 131 added: auto-pilot core infrastructure
- Phase 130 added: cover letter formatting and styling and contents
- Phase 129 added: ai assistance for cover letters in build resume flow
- Phase 128 added: cover letter integration into build resume flow
- Phase 127 added: template folder refactor
- v4.4 completed: Cover Letters (Phases 120-130)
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
| 52 | Fix TypeScript error '(string | null | undefined)[]' not assignable to 'string[]' | 2026-03-24 | 2fb47ebd |
| Phase 138 P02 | 600 | 4 tasks | 5 files |
| Phase 138 P01 | 63074265 | 3 tasks | 8 files |
| Phase 138 P03 | 8 | 3 tasks | 3 files |
| Phase 139 P01 | 75 | 1 tasks | 1 files |
| Phase 139 P1 | 2 | 1 tasks | 1 files |
| Phase 139 P02 | 183 | 2 tasks | 2 files |
| Phase 140 P01 | 600 | 5 tasks | 5 files |
| Phase 140 P02 | 1500 | 4 tasks | 8 files |
| Phase 140-smart-defaults-integration P03 | 5 | 5 tasks | 5 files |
| Phase 141 P01 | 5 | 3 tasks | 3 files |
| Phase 141 P02 | 2 | 2 tasks | 2 files |
| Phase 142 P01 | 5 | 3 tasks | 2 files |

## Session Continuity

- **Last Action:** Phase 137 P01 Quick Setup Shell complete — shipped 2026-03-25
- **Last activity:** 2026-03-27
- **Next Step:** Phase 137 verification, then proceed to Phase 138 (Inline Deselection)
