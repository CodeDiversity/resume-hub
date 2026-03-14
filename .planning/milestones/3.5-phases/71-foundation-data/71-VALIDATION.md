---
phase: 71
slug: foundation-data
status: ready
nyquist_compliant: true
wave_0_complete: true
created: 2026-03-10
validated: 2026-03-10
validation_audit:
  gaps_found: 0
  resolved: 0
  escalated: 0
  manual_only: 0
---

# Phase 71 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Jest 30.x + Vitest 4.0.18 |
| **Config file** | `server/package.json`, `client/vitest.config.ts` |
| **Quick run command** | `cd server && npm test -- --runInBand --runTestsByPath src/resumes/__tests__/resumes.dto.spec.ts src/resumes/__tests__/resumes.validation-pipe.spec.ts src/resumes/__tests__/resumes.service.spec.ts` |
| **Full suite command** | `npm run lint:ci && npm run test:ci` |
| **Estimated runtime** | ~60 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd server && npm test -- --runInBand --runTestsByPath src/resumes/__tests__/resumes.dto.spec.ts src/resumes/__tests__/resumes.validation-pipe.spec.ts src/resumes/__tests__/resumes.service.spec.ts`
- **After every plan wave:** Run `npm run lint:ci && npm run test:ci`
- **Before `$gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 71-01-01 | 01 | 1 | TPL-01 | unit | `cd server && npm test -- --runInBand --runTestsByPath src/resumes/__tests__/resumes.service.spec.ts` | ✅ | ⬜ pending |
| 71-01-02 | 01 | 1 | TPL-01, TPL-02 | schema | `cd server && npm test -- --runInBand --runTestsByPath src/resumes/__tests__/resumes.dto.spec.ts src/resumes/__tests__/resumes.validation-pipe.spec.ts` | ✅ | ⬜ pending |
| 71-01-03 | 01 | 1 | TPL-01, TPL-02 | regression | `cd server && npm test -- --runInBand --runTestsByPath src/resumes/__tests__/resumes.dto.spec.ts src/resumes/__tests__/resumes.validation-pipe.spec.ts src/resumes/__tests__/resumes.service.spec.ts` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

*None — All phase behaviors should have automated verification through resume schema, DTO, and service tests.*

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-03-10
