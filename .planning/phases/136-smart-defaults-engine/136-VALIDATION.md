---
phase: 136
slug: smart-defaults-engine
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-25
---

# Phase 136 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Jest 30.2.0 |
| **Config file** | `server/jest.config.js` (needs creation — Wave 0) |
| **Quick run command** | `npm test -- --testPathPattern=smart-defaults --passWithNoTests` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | ~10 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm test -- --testPathPattern=smart-defaults --passWithNoTests`
- **After every plan wave:** Run `npm test`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 136-01-01 | 01 | 1 | DEF-01 | unit | `npm test -- -t "saveLastUsedSelections"` | W0 | ⬜ pending |
| 136-01-02 | 01 | 1 | DEF-01 | unit | `npm test -- -t "getLastUsedSelections"` | W0 | ⬜ pending |
| 136-02-01 | 02 | 1 | DEF-02 | unit | `npm test -- -t "matchSkillsByKeywords"` | W0 | ⬜ pending |
| 136-02-02 | 02 | 1 | DEF-03 | unit | `npm test -- -t "matchBulletsByKeywords"` | W0 | ⬜ pending |
| 136-03-01 | 03 | 1 | DEF-04 | unit | `npm test -- -t "no-job-default-bullets"` | W0 | ⬜ pending |
| 136-03-02 | 03 | 1 | DEF-05 | unit | `npm test -- -t "no-job-default-projects"` | W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `server/jest.config.js` — Jest config for NestJS with ts-jest
- [ ] `server/src/smart-defaults/smart-defaults.service.spec.ts` — stubs for all 6 test cases (DEF-01 through DEF-05)
- [ ] `server/prisma/schema.prisma` — add `UserResumeDefaults` model

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| `UserResumeDefaults` Prisma schema syntax | DEF-01 | Requires `npx prisma validate` | Run `cd server && npx prisma validate` and confirm "Schema is valid" |

*If none: "All phase behaviors have automated verification."*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
