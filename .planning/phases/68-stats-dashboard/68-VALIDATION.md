---
phase: 68
slug: stats-dashboard
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-09
---

# Phase 68 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.0.18 |
| **Config file** | client/vitest.config.ts |
| **Quick run command** | `npm run test:run` |
| **Full suite command** | `npm run test:run` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm run test:run`
- **After every plan wave:** Run `npm run test:run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 68-01-01 | 01 | 1 | INSTATS-01 | unit | `npm run test:run` | ❌ W0 | ⬜ pending |
| 68-01-02 | 01 | 1 | INSTATS-02 | unit | `npm run test:run` | ❌ W0 | ⬜ pending |
| 68-01-03 | 01 | 1 | INSTATS-03 | unit | `npm run test:run` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/interviews/components/__tests__/InterviewStats.test.tsx` — unit tests for InterviewStats component covering INSTATS-01, INSTATS-02, INSTATS-03
- [ ] `server/src/interviews/__tests__/interviews.controller.spec.ts` — add test for GET /interviews endpoint

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| /stats page renders correctly | INSTATS-01, INSTATS-02, INSTATS-03 | Visual verification of layout | Navigate to /stats, verify both ApplicationStats and InterviewStats display |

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
