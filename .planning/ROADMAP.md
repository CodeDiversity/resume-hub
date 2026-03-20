# Roadmap: Resume Hub

## Milestones

- ✅ **v4.2: Template Experience** — Phases 110, 111, 112, 113 (shipped 2026-03-20)
- ✅ **v4.1: Legal Pages + Password Reset** — Phases 106, 107-109, 01-pm-feature-95 (shipped 2026-03-19)
- ✅ **v4.0: One-Paste Job Import** — Phases 102-105 (shipped 2026-03-18)
- ✅ **v3.14: E2E Testing** — Phases 99-101 (shipped 2026-03-17)
- ✅ **v3.13: Header Auto-Population** — Phase 98 (shipped 2026-03-16)
- ✅ **v3.12: Form Validation** — Phase 97 (shipped 2026-03-16)
- ✅ **v3.11: Resume Contact Header** — Phase 96 (shipped 2026-03-16)
- ✅ **v3.10: AI Feature Flag** — Phase 95 (shipped 2026-03-15)

---
## v4.2: Template Experience

**Goal:** Improve resume template visual quality and add template selection UX.

### Phases

- [x] **Phase 110: Modern Template Refinement** — Improve template visual design (TPL-01) - Plan 01 complete
- [x] **Phase 111: Visual Template Picker** — Show actual template preview thumbnails (TPL-02) - Plan 01 complete
- [x] **Phase 112: Template Customization** — Font selection, section reordering with Up/Down buttons, persistence via auto-save (TPL-03, TPL-04, TPL-05) (completed 2026-03-20)

### Phase Details

#### Phase 110: Modern Template Refinement
**Goal:** Users see improved visual design with better typography, spacing, and hierarchy

**Depends on:** None (first phase of milestone)

**Requirements:** TPL-01

**Success Criteria** (what must be TRUE):
1. Modern template header card displays without "Resume Snapshot" label
2. Contact pills render with consistent styling across all resume types
3. Section headings show clear typographic hierarchy (size, weight distinguishable)
4. Section spacing is consistent throughout the document
5. Modern template looks cohesive and contemporary

**Plans:** 1/1 plans complete
- [x] 110-01-PLAN.md — ModernTemplate refinements and PDFSection accent underline

---

#### Phase 111: Visual Template Picker
**Goal:** Users can see actual template previews when selecting a template for their resume

**Depends on:** Phase 110

**Requirements:** TPL-02

**Success Criteria** (what must be TRUE):
1. Template picker displays rendered template previews (not abstract colored boxes)
2. Previews show meaningful layout and typography with sample data
3. Previews load efficiently (lazy loading acceptable)
4. Picker maintains responsive behavior on mobile devices

**Plans:** 1/1 plans complete
- [x] 111-01-PLAN.md — Visual template picker with rendered HTML previews

---

#### Phase 112: Template Customization
**Goal:** Users can personalize their resume templates and have those choices persist

**Depends on:** Phase 111

**Requirements:** TPL-03, TPL-04, TPL-05

**Success Criteria** (what must be TRUE):
1. User can select font family from at least 7 options (Inter, Roboto, Open Sans, Lato, Source Sans 3, Montserrat, Lora)
2. User can reorder resume sections via Up/Down buttons in the Organize step
3. Selected font applies to PDF and HTML renders
4. Section order changes apply to PDF and HTML renders
5. Template selection, font, color, and section order auto-save without explicit Save click
6. Template selection and customization persists when user returns to resume

**Plans:** 1/1 plans complete
- [x] 112-01-PLAN.md — Auto-save for styling and section order changes

---

### Phase 113: BuildResumeWorkFlow Refactor

**Goal:** Refactor BuildResumeWorkflow.tsx (1100 lines) into smaller, focused components while maintaining all existing functionality. This is a structural/code organization refactor.

**Depends on:** Phase 112

**Requirements:** None (refactor phase - no new requirements)

**Success Criteria** (what must be TRUE):
1. All pure utility functions extracted to workflowUtils.ts
2. Dialog state and handlers extracted to focused hooks (useBulletDialog, useSkillDialog, useAiRewriteDialog)
3. BuildResumeWorkflow.tsx imports from extracted modules
4. Component props interface unchanged (resume?, initialJobId?, onSaved?)
5. STAGES array and step navigation logic preserved
6. All existing tests pass
7. No lint errors

**Plans:** 4/4 plans complete

Plans:
- [x] 113-01-PLAN.md — Extract utilities to workflowUtils.ts
- [x] 113-02-PLAN.md — Extract dialog hooks (useBulletDialog, useSkillDialog)
- [x] 113-03-PLAN.md — Extract useAiRewriteDialog hook
- [x] 113-04-PLAN.md — Final verification and cleanup

---

### Phase 114: add eslint with sensible rules, less strict

**Goal:** Configure ESLint for client/ directory with sensible rules that warn but never fail the build. Focus on catching real bugs, not style issues.

**Depends on:** Phase 113

**Requirements:** LINT-01 (ESLint configured with sensible rules for client/)

**Success Criteria** (what must be TRUE):
1. ESLint runs on client/ directory without failing the build
2. Unused variables produce warnings, not errors
3. Underscore-prefixed unused vars are allowed
4. ESLint exit code is 0 even with warnings

**Plans:** 1/1 plans complete

Plans:
- [ ] 114-01-PLAN.md — Configure eslint.config.js with sensible warn-level rules

---

## Phase Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 110. Modern Template Refinement | 1/1 | Complete    | 2026-03-19 |
| 111. Visual Template Picker | 1/1 | Complete    | 2026-03-19 |
| 112. Template Customization | 1/1 | Complete    | 2026-03-20 |
| 113. BuildResumeWorkFlow Refactor | 4/4 | Complete    | 2026-03-20 |
| 114. ESLint Sensible Rules | 1/1 | Complete   | 2026-03-20 |

---

## Coverage

| Requirement | Phase | Status |
|-------------|-------|--------|
| TPL-01 | Phase 110 | Complete |
| TPL-02 | Phase 111 | Complete |
| TPL-03 | Phase 112 | Pending |
| TPL-04 | Phase 112 | Pending |
| TPL-05 | Phase 112 | Pending |
| LINT-01 | Phase 114 | In Progress |

**Coverage:** 6/6 v1 requirements mapped

---

*Archived milestones in .planning/milestones/*
