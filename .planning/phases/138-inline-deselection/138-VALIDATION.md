---
phase: 138
slug: inline-deselection
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-26
---

# Phase 138 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 2.x + React Testing Library |
| **Config file** | `client/vitest.config.ts` |
| **Quick run command** | `cd client && npx vitest run src/features/resumes/components/build-resume/__tests__/QuickSetupShell.test.tsx --reporter=verbose` |
| **Full suite command** | `cd client && npx vitest run src/features/resumes/components/build-resume/ --reporter=verbose` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd client && npx vitest run src/features/resumes/components/build-resume/__tests__/SectionCards.test.tsx --reporter=verbose`
- **After every plan wave:** Run `cd client && npx vitest run src/features/resumes/components/build-resume/ --reporter=verbose`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 138-01-01 | 01 | 1 | QS-02 | unit | `vitest run SectionCards.test.tsx` | W0 | ⬜ pending |
| 138-01-02 | 01 | 1 | QS-03 | unit | `vitest run SectionCards.test.tsx` | W0 | ⬜ pending |
| 138-01-03 | 01 | 1 | QS-04 | unit | `vitest run SectionCards.test.tsx` | W0 | ⬜ pending |
| 138-01-04 | 01 | 1 | QS-05 | unit | `vitest run SectionCards.test.tsx` | W0 | ⬜ pending |
| 138-01-05 | 01 | 1 | ORG-02 | unit | `vitest run SectionCards.test.tsx` | W0 | ⬜ pending |
| 138-02-01 | 02 | 2 | QS-03 | unit | `vitest run QuickSetupShell.test.tsx` | existing | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/resumes/components/build-resume/__tests__/SectionCards.test.tsx` — covers QS-02, QS-03, QS-04, QS-05, ORG-02
- [ ] Extend `client/src/features/resumes/components/build-resume/__tests__/QuickSetupShell.test.tsx` — add Redux sync assertions for QS-03
- [ ] `client/src/features/resumes/redux/__tests__/builderSlice.test.tsx` — add tests for `updateCoverLetterDraft` if not already covered

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Toggle disabled appearance when OFF | QS-02 | Visual opacity styling requires screenshot diff | 1. Toggle section OFF 2. Verify chevron opacity < 0.5 3. Screenshot matches baseline |
| Dashed border on empty sections | ORG-02 | Border style requires visual verification | 1. Create user with empty Skills 2. Screenshot QuickSetup shell 3. Verify dashed border card |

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
