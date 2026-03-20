---
phase: 83
slug: frontend-feature-flag-infrastructure
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-14
---

# Phase 83 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.0.18 |
| **Config file** | client/vitest.config.ts |
| **Quick run command** | `npm run test:run -- feature-flags/` |
| **Full suite command** | `npm run test:run` |
| **Estimated runtime** | ~10 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm run test:run -- feature-flags/`
- **After every plan wave:** Run `npm run test:run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 83-01-01 | 01 | 1 | FLAG-06 | unit | `npm run test:run -- feature-flags/config` | ⬜ W0 | ⬜ pending |
| 83-01-02 | 01 | 1 | FLAG-06 | unit | `npm run test:run -- feature-flags/useFeatureFlag` | ⬜ W0 | ⬜ pending |
| 83-01-03 | 01 | 1 | FLAG-07 | unit | `npm run test:run -- feature-flags/AiFlagWrapper` | ⬜ W0 | ⬜ pending |
| 83-01-04 | 01 | 1 | FLAG-06 | unit | `npm run test:run -- feature-flags/` | ⬜ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/feature-flags/config.ts` — Flag configuration with strict parsing
- [ ] `client/src/features/feature-flags/useFeatureFlag.ts` — Hook implementation
- [ ] `client/src/features/feature-flags/AiFlagWrapper.tsx` — Wrapper component
- [ ] `client/src/features/feature-flags/index.ts` — Barrel exports
- [ ] `client/src/features/feature-flags/config.test.ts` — Config parsing tests
- [ ] `client/src/features/feature-flags/useFeatureFlag.test.ts` — Hook tests
- [ ] `client/src/features/feature-flags/AiFlagWrapper.test.tsx` — Wrapper component tests

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Development warning appears in console when VITE_AI_ENABLED is missing | FLAG-06 | Console output verification | Run in dev mode, check console for warning |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
