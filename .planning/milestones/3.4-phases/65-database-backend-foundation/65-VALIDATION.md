---
phase: 65
slug: database-backend-foundation
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-09
---

# Phase 65 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Jest 30.x |
| **Config file** | jest.config.js (root) |
| **Quick run command** | `npm run test -- --testPathPattern="interviews" --passWithNoTests` |
| **Full suite command** | `npm run test -- --testPathPattern="interviews"` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm run test -- --testPathPattern="interviews" --passWithNoTests`
- **After every plan wave:** Run `npm run test -- --testPathPattern="interviews"`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 65-01-01 | 01 | 1 | INTCRUD-01 | unit | `npm run test -- --testPathPattern="interviews.service.spec"` | ⬜ pending |
| 65-01-02 | 01 | 1 | INTM-01 | unit | `npm run test -- --testPathPattern="interviews.service.spec"` | ⬜ pending |
| 65-01-03 | 01 | 1 | INTM-04 | unit | `npm run test -- --testPathPattern="interviews.service.spec"` | ⬜ pending |
| 65-01-04 | 01 | 1 | INTM-05 | unit | `npm run test -- --testPathPattern="interviews.service.spec"` | ⬜ pending |
| 65-01-05 | 01 | 1 | INTM-06 | unit | `npm run test -- --testPathPattern="interviews.service.spec"` | ⬜ pending |
| 65-02-01 | 02 | 1 | INTCRUD-02 | unit | `npm run test -- --testPathPattern="interviews.service.spec"` | ⬜ pending |
| 65-02-02 | 02 | 1 | INTM-08 | unit | `npm run test -- --testPathPattern="interviews.service.spec"` | ⬜ pending |
| 65-02-03 | 02 | 1 | INTM-09 | unit | `npm run test -- --testPathPattern="interviews.service.spec"` | ⬜ pending |
| 65-03-01 | 03 | 2 | INTCRUD-03 | unit | `npm run test -- --testPathPattern="interviews.service.spec"` | ⬜ pending |
| 65-03-02 | 03 | 2 | INTM-02 | unit | `npm run test -- --testPathPattern="interviews.service.spec"` | ⬜ pending |
| 65-03-03 | 03 | 2 | INTM-03 | unit | `npm run test -- --testPathPattern="interviews.service.spec"` | ⬜ pending |
| 65-04-01 | 04 | 2 | INTCRUD-05 | unit | `npm run test -- --testPathPattern="interviews.service.spec"` | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `server/src/interviews/__tests__/interviews.service.spec.ts` — covers all CRUD operations
- [ ] `server/src/interviews/__tests__/interviews.controller.spec.ts` — covers HTTP layer
- Framework install: Not needed — Jest already in package.json

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| None required | All requirements have automated test coverage | - | - |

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
