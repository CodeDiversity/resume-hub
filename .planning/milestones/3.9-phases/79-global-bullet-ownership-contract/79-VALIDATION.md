---
phase: 79
slug: global-bullet-ownership-contract
status: complete
nyquist_compliant: true
wave_0_complete: true
created: 2026-03-14
---

# Phase 79 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Server Framework** | Jest 29.x |
| **Server Config** | jest.config.js |
| **Server Quick Run** | `npm run test -- --testPathPattern=bullets.service.spec.ts` |
| **Server Full Suite** | `npm run test` (298 tests) |
| **Server Runtime** | ~11 seconds |
| **Client Framework** | Vitest 4.x |
| **Client Config** | vitest.config.ts |
| **Client Quick Run** | `npm run test -- --run src/services/__tests__/bullets.test.ts` |
| **Client Full Suite** | `npm run test -- --run` (589 tests) |
| **Client Runtime** | ~23 seconds |

---

## Sampling Rate

- **After every task commit:** Run server quick test + client bullets test
- **After every plan wave:** Run full server suite + full client suite
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 79-01-01 | 01 | 1 | AI-07: Ownership enforcement | unit | `npm run test -- --testPathPattern=bullets.service.spec.ts` | ✅ | ✅ green |
| 79-01-02 | 01 | 1 | AI-11: originalText preservation | unit | `npm run test -- --testPathPattern=bullets.service.spec.ts` | ✅ | ✅ green |
| 79-02-01 | 02 | 2 | AI-09: Frontend API with new fields | unit | `npm run test -- --run src/services/__tests__/bullets.test.ts` | ✅ | ✅ green |
| 79-02-02 | 02 | 2 | AI-10: Clear local overrides | unit | `npm run test -- --run src/features/resumes/redux/__tests__/builderSlice.ai.test.ts` | ✅ | ✅ green |
| 79-02-03 | 02 | 2 | AI-15: State transition draft→canonical | unit | `npm run test -- --run src/features/resumes/redux/__tests__/builderSlice.ai.test.ts` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] `server/src/bullets/__tests__/bullets.service.spec.ts` — ownership + originalText tests
- [x] `client/src/services/__tests__/bullets.test.ts` — isAiOptimized field tests
- [x] `client/src/features/resumes/redux/__tests__/builderSlice.ai.test.ts` — override management tests

*Existing infrastructure covers all phase requirements.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| None | - | - | - |

*All phase behaviors have automated verification.*

---

## Validation Audit 2026-03-14

| Metric | Count |
|--------|-------|
| Gaps found | 1 |
| Resolved | 1 |
| Escalated | 0 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 30s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-03-14