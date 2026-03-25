---
phase: 131
slug: auto-pilot-core-infrastructure
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-23
---

# Phase 131 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest |
| **Config file** | `vitest.config.ts` (existing) |
| **Quick run command** | `npm test -- --run src/components/cover-letter/cover-letter-step.test.tsx` |
| **Full suite command** | `npm test -- --run` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm test -- --run src/components/cover-letter/cover-letter-step.test.tsx`
- **After every plan wave:** Run `npm test -- --run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 131-01-01 | 01 | 1 | APLT-01 | unit | `npm test -- --run src/components/cover-letter/cover-letter-step.test.tsx` | ✅ W0 | ⬜ pending |
| 131-01-02 | 01 | 1 | APLT-02 | unit | `npm test -- --run src/components/cover-letter/cover-letter-step.test.tsx` | ✅ W0 | ⬜ pending |
| 131-01-03 | 01 | 1 | APLT-08 | unit | `npm test -- --run src/components/cover-letter/cover-letter-step.test.tsx` | ✅ W0 | ⬜ pending |
| 131-02-01 | 02 | 1 | APLT-01 | unit | `npm test -- --run src/components/cover-letter/cover-letter-step.test.tsx` | ✅ W0 | ⬜ pending |
| 131-02-02 | 02 | 1 | APLT-02 | unit | `npm test -- --run src/components/cover-letter/cover-letter-step.test.tsx` | ✅ W0 | ⬜ pending |
| 131-02-03 | 02 | 1 | APLT-08 | unit | `npm test -- --run src/components/cover-letter/cover-letter-step.test.tsx` | ✅ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/components/cover-letter/cover-letter-step.test.tsx` — existing test file, add tests for auto-pilot button, edit-lock, review banner
- [ ] `src/components/cover-letter/` — ensure CoverLetterStep test coverage for new states

*Existing test infrastructure covers most needs. Phase 131 is UI work with client-side component tests.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Button visually distinct ("powerful and fast") | APLT-01 | Visual design verification | Manual: verify button is visually prominent, not buried |
| Confidence badge colors (green/yellow/red) | APLT-02 | Visual UI verification | Manual: trigger auto-pilot, verify badge colors match confidence |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
