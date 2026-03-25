---
phase: 124
slug: personalization-engine
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-22
---

# Phase 124 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest (project default) |
| **Config file** | `client/vitest.config.ts` |
| **Quick run command** | `cd client && npx vitest run src/features/coverLetters/utils --reporter=dot` |
| **Full suite command** | `cd client && npx vitest run --reporter=dot` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd client && npx vitest run src/features/coverLetters/utils/substitutePlaceholders.test.ts --reporter=dot`
- **After every plan wave:** Run `cd client && npx vitest run --reporter=dot`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 124-01-01 | 01 | 1 | PER-01 ({{company}}) | unit | `npx vitest run utils/substitutePlaceholders.test.ts` | ❌ W0 | ⬜ pending |
| 124-01-02 | 01 | 1 | PER-02 ({{jobTitle}}) | unit | `npx vitest run utils/substitutePlaceholders.test.ts` | ❌ W0 | ⬜ pending |
| 124-01-03 | 01 | 1 | PER-03 ({{hiringManager}} fallback) | unit | `npx vitest run utils/substitutePlaceholders.test.ts` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/coverLetters/utils/substitutePlaceholders.ts` — main utility
- [ ] `client/src/features/coverLetters/utils/__tests__/substitutePlaceholders.test.ts` — unit tests for PER-01, PER-02, PER-03
- [ ] `client/src/features/coverLetters/types/personalization.d.ts` — PersonalizationValues type
- [ ] Vitest already installed (detected in existing test files)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Prisma schema migration | PER-08 (hiringManager field) | Database migration | `npx prisma migrate dev` must succeed |
| DTO type alignment | PER-08 | Type check only | `npx tsc --noEmit` passes |

*If none: "All phase behaviors have automated verification."*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
