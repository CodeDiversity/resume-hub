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

## Cross-Milestone Trends

### Process Evolution

| Milestone | Sessions | Phases | Key Change |
|-----------|----------|--------|------------|
| v1.0 | ~25 | 6 | Initial MVP build with GSD workflow |

### Cumulative Quality

| Milestone | Tests | Coverage | Zero-Dep Additions |
|-----------|-------|----------|-------------------|
| v1.0 | 266 | N/A | 0 |

### Top Lessons (Verified Across Milestones)

1. First milestone - no cross-milestone data yet
