---
phase: 85
slug: graceful-degradation-verification
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-14
---

# Phase 85 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest |
| **Config file** | `client/vitest.config.ts` |
| **Quick run command** | `cd client && vitest run --reporter=verbose --passWithNoTests` |
| **Full suite command** | `cd client && vitest run` |
| **Estimated runtime** | ~60 seconds |

---

## Sampling Rate

- **After every task commit:** Run quick command
- **After every plan wave:** Run full suite
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 90 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 85-01-01 | 01 | 1 | FLAG-11 | integration | `vitest run` | ⬜ pending |
| 85-01-02 | 01 | 1 | FLAG-12 | integration | `vitest run` | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/resumes/__tests__/BuildResumePage.test.tsx` — integration tests for resume building without AI
- [ ] `client/src/features/dashboard/__tests__/Dashboard.test.tsx` — integration tests for dashboard without AI

*Existing infrastructure covers most phase requirements. Wave 0 adds missing integration tests.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Verify all routes accessible without AI | FLAG-11 | Browser testing needed | Manual test: set AI_ENABLED=false, visit each route |
| Verify non-AI flows work identically | FLAG-12 | Complex user journeys | Manual test: create/edit resume without AI |

*Most behaviors have automated verification. Manual verification needed for end-to-end flows.*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 90s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
