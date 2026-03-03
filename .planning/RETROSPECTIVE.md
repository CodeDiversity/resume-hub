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

## Cross-Milestone Trends

### Process Evolution

| Milestone | Sessions | Phases | Key Change |
|-----------|----------|--------|------------|
| v1.0 | ~25 | 6 | Initial MVP build with GSD workflow |
| v2.0 | ~10 | 10 | Resume Builder Enhancement |
| v2.1 | ~8 | 8 | Work History Integration with gap closure |

### Cumulative Quality

| Milestone | Tests | Coverage | Zero-Dep Additions |
|-----------|-------|----------|-------------------|
| v1.0 | 266 | N/A | 0 |
| v2.0 | 266+ | N/A | 0 |
| v2.1 | 266+ | N/A | 0 |

### Top Lessons (Verified Across Milestones)

1. Gap-closure phases (26-29) should be planned upfront or caught via pre-ship audit
2. Single-plan phases enable faster execution
3. Audit before milestone completion catches critical integration issues
