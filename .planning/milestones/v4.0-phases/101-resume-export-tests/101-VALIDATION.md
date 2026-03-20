---
phase: 101
slug: resume-export-tests
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-17
---

# Phase 101 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Playwright 1.57.0 |
| **Config file** | client/playwright.e2e.config.ts (from Phase 99) |
| **Quick run command** | `npm run test:e2e -- --grep "resume\|export"` |
| **Full suite command** | `npm run test:e2e` |
| **Estimated runtime** | ~120 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm run test:e2e -- --grep "resume\|export"`
- **After every plan wave:** Run `npm run test:e2e`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 120 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 101-01-01 | 01 | 1 | RES-01 | e2e | `npm run test:e2e -- --grep "create"` | ✅ W0 | ⬜ pending |
| 101-01-02 | 01 | 1 | RES-02 | e2e | `npm run test:e2e -- --grep "list"` | ✅ W0 | ⬜ pending |
| 101-01-03 | 01 | 1 | EXP-01 | e2e | `npm run test:e2e -- --grep "export"` | ✅ W0 | ⬜ pending |
| 101-01-04 | 01 | 1 | EXP-02 | e2e | `npm run test:e2e -- --grep "download"` | ✅ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/tests/e2e/resume.spec.ts` — E2E tests for RES-01, RES-02, EXP-01, EXP-02
- [ ] `client/tests/e2e/` — fixtures from Phase 99 available

*Existing infrastructure covers all phase requirements.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| PDF content verification | EXP-01 | Requires PDF parsing; verify download trigger is sufficient for v3.14 | Export button triggers PDF generation |

*All phase behaviors have automated verification.*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 120s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending