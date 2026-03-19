# Roadmap: Resume Hub

## Milestones

- ✅ **v4.1: Legal Pages + Password Reset** — Phases 106, 107-109 (gap closure), 01-pm-feature-95 (in progress)
- ✅ **v4.0: One-Paste Job Import** — Phases 102-105 (shipped 2026-03-18)
- ✅ **v3.14: E2E Testing** — Phases 99-101 (shipped 2026-03-17)
- ✅ **v3.13: Header Auto-Population** — Phase 98 (shipped 2026-03-16)
- ✅ **v3.12: Form Validation** — Phase 97 (shipped 2026-03-16)
- ✅ **v3.11: Resume Contact Header** — Phase 96 (shipped 2026-03-16)
- ✅ **v3.10: AI Feature Flag** — Phase 95 (shipped 2026-03-15)

## In Progress

### Phase 107: Fix REQUIREMENTS.md Traceability
**Goal:** Add missing v3.12 requirements and fix PR traceability mapping
**Requirements**: RESMV, BLTV, PROFV (verified but missing), PR-01 through PR-15
**Gap Closure:** Closes audit findings - missing v3.12 requirements and incorrect PR phase mapping

Plans:
- [ ] 107-01-PLAN.md — Fix REQUIREMENTS.md traceability matrix

### Phase 108: Migrate Phase 93 to @shared/forms
**Goal:** Replace local Zod schemas with @shared/forms schemas in Phase 93
**Requirements**: Integration gap from v3.12 audit
**Gap Closure:** Closes Phase 93 → Phase 90 integration gap (uses local schemas instead of shared)

Plans:
- [x] 108-01-PLAN.md — Migrate JobForm, ApplicationForm, InterviewForm to use shared schemas (completed 2026-03-19)

### Phase 109: Add VALIDATION.md to phases 90-94
**Goal:** Create Nyquist VALIDATION.md files for phases that are missing them
**Requirements**: Tech debt from v3.12 audit
**Gap Closure:** Closes Nyquist compliance gap for phases 90-94

Plans:
- [ ] 109-01-PLAN.md — Create VALIDATION.md for phases 91, 92, 93, 94

---

### Phase 01-pm-feature-95: Password Reset Flow

**Goal:** Add forgot password and reset password functionality allowing users to recover their accounts via email-based token
**Requirements**: From CONTEXT.md - password reset endpoints, email token, 1-hour expiry
**Depends on:** Phase 0 (foundation complete)
**Plans:** 1/1 plans complete

Plans:
- [x] 01-01-PLAN.md — Database schema and Zod DTOs (completed 2026-03-19)
- [x] 01-02-PLAN.md — Backend API endpoints (completed 2026-03-19)
- [ ] 01-03-PLAN.md — Client pages and routing

---

*Generated: 2026-03-19*
*See archived milestones in .planning/milestones/*
