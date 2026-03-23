# Project Retrospective

*A living document updated after each milestone. Lessons feed forward into future planning.*

## Milestone: v1.0 — MVP

**Shipped:** 2026-02-25
**Phases:** 6 | **Plans:** 21 | **Tasks:** ~95 commits

### What Was Built
- Stack migration from Next.js to Vite + React (client) and NestJS + Prisma (server)
- JWT authentication system with signup, login, logout, session persistence
- Bullet library with CRUD operations, tags (tech, domain, impact, seniority), strength ratings
- Job capture system with metadata (company, title, location, remote status, link, date)
- JD Parser with keyword extraction, coverage score, missing keyword highlighting
- Resume builder with bullet selection, drag-and-drop reordering, PDF export
- Application tracker with kanban view (applied → screened → rounds → offer/reject)
- Test suite with 266 tests passing

### What Worked
- Phase planning with clear success criteria enabled fast execution
- Atomic commits with feature prefixes (feat, fix, test, docs) made progress easy to track
- NestJS module pattern with DTOs provided consistent API structure
- MUI v7 with Grid size prop worked well for responsive layouts

### What Was Inefficient
- Stack migration mid-project (Phase 0 → 00.1) caused context switching
- Some TypeScript strict mode issues required fixes after initial implementation
- Test phase (1.4) had to be partially completed post-migration

### Patterns Established
- NestJS CRUD pattern with user ownership via req.user.id
- React hooks for API state management (without TanStack Query initially)
- JWT auth header pattern with Bearer token
- @dnd-kit for drag-and-drop functionality
- @react-pdf/renderer for PDF generation

### Key Lessons
1. Complete tech stack decisions before Phase 1 to avoid mid-project migrations
2. Use type imports (import type) for TypeScript verbatimModuleSyntax compliance
3. Add JwtAuthGuard to all protected endpoints early to avoid security gaps

### Cost Observations
- Model mix: primarily Opus for planning, Sonnet for execution
- Sessions: ~25
- Notable: v1.0 completed in 3 days with all core features functional

---

## Milestone: v2.1 — Work History Integration

**Shipped:** 2026-03-03
**Phases:** 8 | **Plans:** 8 | **Tasks:** ~50 commits

### What Was Built
- Work History Selection: Checkbox list of jobs, expand to see bullets, select/deselect bullets per job
- Section Management: Drag-drop reordering, visibility toggles per job
- PDF Rendering: Work History section with company, title, dates, location, selected bullets
- Resume Preview: Work History display with selected bullets (matching PDF)
- Integration fixes: Fixed ResumePreview workHistory prop, bullet filtering
- UI polish: Fixed alignment in WorkHistorySelector
- Bug fix: Independent selection for WorkHistorySelector and BulletSelector

### What Worked
- Gap-closure phases (26-29) allowed shipping with known issues closed
- Audit before milestone completion caught critical integration gaps
- Single-plan phases (mostly) enabled fast execution

### What Was Inefficient
- Phase 27 added mid-stream (UI polish request) - should have been part of initial scope
- Phase 29 gap closure could have been caught earlier with more thorough pre-ship testing

### Patterns Established
- Set-based bullet filtering pattern (O(1) lookup with Set.has())
- Section-based bullet selection via sections.bulletIds array

### Key Lessons
1. Audit phase before milestone completion catches integration issues
2. Gap-closure phases enable shipping with confidence
3. Phase numbering: base phases (23-25) + fix phases (26-29) for clear scope

### Cost Observations
- Model mix: primarily Sonnet for execution
- Sessions: ~8
- Notable: Fast milestone - completed in 1 day with gap closure

---

## Milestone: v3.3 — Applications Refresh

**Shipped:** 2026-03-09
**Phases:** 4 | **Plans:** 5 | **Tasks:** ~50 commits

### What Was Built
- Fixed Kanban drag-drop with @dnd-kit useDroppable hooks on columns
- List view with proper column order and sorting by date
- Search and filter bar with job title/company search and stage dropdown
- Stats dashboard with 4 metric cards (total, response rate, interviews, offers)
- Quick action buttons (advance/go back) revealed on card hover
- Empty state components with CTA for both Kanban and List views
- Stage-colored columns and card indicators for visual distinction

### What Worked
- Single-plan phases (62, 63, 64) enabled rapid execution
- Phase 61 UAT gap closure (drag ghost + delete modal) fixed remaining issues
- Audit before completion caught checkbox documentation gap (APP-07-10)

### What Was Inefficient
- APP-07 through APP-10 checkboxes not updated in REQUIREMENTS.md after verification
- Minor Nyquist validation gaps for phases 61, 62, 64 (VALIDATION.md files missing)

### Patterns Established
- FilterBar component pattern: search + filter controls with horizontal layout
- Stats card pattern: Card with left border color, icon, title, value
- Hover action pattern: opacity 0 → opacity 1 with transition

### Key Lessons
1. Update REQUIREMENTS.md checkboxes immediately after verification
2. Run Nyquist validation as part of phase completion, not after
3. Audit before milestone completion catches documentation gaps

### Cost Observations
- Model mix: Sonnet for execution, Opus for planning
- Sessions: ~4
- Notable: Fast completion in 1 day

---

## Milestone: v3.5 — Dashboard Improvements & Resume Management

**Shipped:** 2026-03-10
**Phases:** 2 | **Plans:** 3 | **Tasks:** ~20 commits

### What Was Built
- Dashboard metrics: Application overview with stage counts, quick stats (total, response rate, interview rate)
- Recent activity feed: Merged application/interview timeline, last 10 items with timestamps
- Upcoming interviews widget: Next 3 scheduled interviews sorted by date
- Resume management: Edit/Delete buttons on dashboard with confirmation dialog
- Resume deletion safety: Warning for linked applications, Prisma onDelete: SetNull, RTK cross-slice invalidation

### What Worked
- Phase 69 data layer hooks (useDashboardMetrics, useRecentActivity, useUpcomingInterviews) with 29 tests
- Phase 70 cross-slice invalidation pattern for resume-application relations
- Metrics-first dashboard layout: Quick stats, application overview, upcoming interviews, recent activity above resume management

### What Was Inefficient
- Phase 69 Nyquist validation incomplete (manual-only verification for Dashboard page test)
- Wave 0 test files not created for all hook automated tests

### Patterns Established
- Pure function hooks with client-side aggregation (no new backend endpoints needed)
- Cross-slice RTK Query invalidation pattern for related entity deletion
- 1-second cooldown delete confirmation with linked apps warning

### Key Lessons
1. Component tests provide adequate coverage for dashboard composition
2. Cross-slice invalidation ensures cache consistency across related features
3. Prisma onDelete: SetNull handles database-level referential integrity

### Cost Observations
- Model mix: Sonnet for execution
- Sessions: ~2
- Notable: Fast completion in 1 day

---

## Milestone: v4.4 — Cover Letters

**Shipped:** 2026-03-23
**Phases:** 11 | **Plans:** 27 | **Tasks:** ~192 commits

### What Was Built
- Full cover letter template system: CRUD library (Phase 120-121), clone feature (Phase 123)
- Application integration: link/unlink cover letters to job applications (Phase 122)
- Personalization engine: {{company}}, {{jobTitle}}, {{hiringManager}} placeholders with substitution (Phase 124)
- Preview modal with unfilled placeholder highlighting and validation (Phase 125)
- PDF generation with ATS-friendly output matching resume design tokens (Phase 126)
- Template registration refactor: per-template folder structure with co-located definition.ts (Phase 127)
- Build Resume integration: CoverLetterStep as optional checkbox-gated step (Phase 128)
- AI assistance: keyword extraction and draft generation via Ollama (Phase 129)
- Font family selector: independent cover letter typography (Phase 130)

### What Worked
- 11 phases executed in 2 days (2026-03-21 to 2026-03-23)
- Phase 127 template refactor (8 plans) completed smoothly despite complexity
- Audit phase before milestone completion caught missing Phase 129 VERIFICATION.md
- Integration checker verified all 14 cross-phase exports wired correctly
- Shared primitives pattern (CoverLetterContentFields, CoverLetterPreviewContent) enabled reuse across flows

### What Was Inefficient
- Phase 129 lacked VERIFICATION.md — integration claims had to be verified manually
- CL-08 was marked deferred in REQUIREMENTS.md but implemented in Phase 129 (doc discrepancy)
- Builder export uses unsubstituted content — intentional per design but not clearly documented
- Phase 130 had two directories (.planning/phases/130 cover-letter-formatting... and .planning/phases/130-cover-letter...) causing some confusion

### Patterns Established
- Structured JSON content blocks (salutation, opening, body[], closing, signature) for flexible cover letter templates
- Independent fontFamily per document type (resume vs cover letter)
- contactParts array for PDF header rendering (per-line contact info)
- AI service abstraction with callOllamaWithTimeout pattern for local Ollama integration
- prevContentRef pattern to prevent infinite re-render loops in reactive forms

### Key Lessons
1. Always create VERIFICATION.md at phase end — missing verification requires manual re-verification
2. Deferred requirements must be explicitly un-deferred before implementation to avoid confusion
3. Intentional design decisions (like unsubstituted builder export) should be documented in plan NOTES
4. Phase directory naming: avoid spaces in directory names

### Cost Observations
- Model mix: primarily Sonnet for execution, Opus for verification/planning
- Sessions: ~8
- Notable: Largest milestone by phase count (11), completed in 2 days

---

## Cross-Milestone Trends

### Process Evolution

| Milestone | Sessions | Phases | Key Change |
|-----------|----------|--------|------------|
| v1.0 | ~25 | 6 | Initial MVP build with GSD workflow |
| v2.0 | ~10 | 10 | Resume Builder Enhancement |
| v2.1 | ~8 | 8 | Work History Integration with gap closure |
| v3.3 | ~4 | 4 | Applications Refresh |
| v3.5 | ~2 | 2 | Dashboard Improvements & Resume Management |
| v4.4 | ~8 | 11 | Full cover letter system (templates, personalization, PDF, AI) |

### Cumulative Quality

| Milestone | Tests | Coverage | Zero-Dep Additions |
|-----------|-------|----------|-------------------|
| v1.0 | 266+ | N/A | 0 |
| v2.x | 266+ | N/A | 0 |
| v3.x | 266+ | N/A | 0 |

### Top Lessons (Verified Across Milestones)

1. Gap-closure phases should be planned upfront or caught via pre-ship audit
2. Single-plan phases enable faster execution
3. Audit before milestone completion catches critical integration issues
4. Component tests often suffice where page-level tests are manual-only
