---
phase: 133
slug: per-block-review-ui
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-23
---

# Phase 133 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest (client), Jest (server) |
| **Config file** | `vitest.config.ts` (client), `jest.config.js` (server) |
| **Quick run command** | `cd client && npm test -- --run src/features/coverLetters/__tests__/coverLetterAi.test.ts` |
| **Full suite command** | `cd client && npm test -- --run && cd ../server && npm test -- --run` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm test -- --run src/features/coverLetters/__tests__/coverLetterAi.test.ts`
- **After every plan wave:** Run full client + server test suites
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 133-01-01 | 01 | 1 | APLT-05 | unit | `npm test -- --run src/features/coverLetters/__tests__/coverLetterAi.test.ts` | ✅ | ⬜ pending |
| 133-01-02 | 01 | 1 | APLT-06 | unit | `npm test -- --run src/features/coverLetters/__tests__/coverLetterAi.test.ts` | ✅ | ⬜ pending |
| 133-01-03 | 01 | 1 | APLT-07 | integration | `npm test -- --run src/features/coverLetters/__tests__/coverLetterAi.test.ts` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/coverLetters/__tests__/coverLetterAi.test.ts` — add tests for `regenerateBlock`
- [ ] `client/src/features/coverLetters/components/__tests__/BlockHighlightWrapper.test.tsx` — add tests for review mode
- [ ] `server/src/cover-letter-ai/__tests__/cover-letter-ai.service.spec.ts` — add tests for per-block confidence parsing

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Per-block confidence dot colors match confidence level | APLT-06 | Visual color verification | Navigate to CoverLetterStep, trigger Auto-Pilot, verify dot colors (green=high, amber=medium, red=low) |

*If none: "All phase behaviors have automated verification."*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
