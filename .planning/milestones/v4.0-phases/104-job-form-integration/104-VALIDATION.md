---
phase: 104
slug: job-form-integration
status: validated
nyquist_compliant: true
wave_0_complete: true
created: 2026-03-18
validated: 2026-03-18
---

# Phase 104 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest |
| **Config file** | client/vitest.config.ts |
| **Quick run command** | `npm run test:run` |
| **Full suite command** | `npm run test` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm run test:run -- JobsPage.test.tsx`
- **After every plan wave:** Run `npm run test`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 104-01-01 | 01 | 1 | INT-01 | unit | `npm run test:run -- JobCard.test.tsx` | ✅ W0 | ✅ green |
| 104-01-02 | 01 | 1 | INT-01 | integration | `npm run test:run -- JobsPage.test.tsx` | ✅ W0 | ✅ green |
| 104-02-01 | 02 | 1 | INT-02 | unit | `npm run test:run -- JobCard.test.tsx` | ✅ W0 | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] `client/src/pages/__tests__/JobsPage.test.tsx` — covers INT-01 (5 tests)
- [x] `client/src/features/jobs/components/__tests__/JobCard.test.tsx` — covers INT-02 (8 new keyword tests)

---

## Manual-Only Verifications

*All phase behaviors have automated verification.*

---

## Validation Audit

| Metric | Count |
|--------|-------|
| Gaps found | 3 |
| Resolved | 3 |
| Escalated | 0 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 30s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** ✅ validated