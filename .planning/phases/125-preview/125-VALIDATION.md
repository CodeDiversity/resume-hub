---
phase: 125
slug: preview
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-22
---

# Phase 125 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest (existing project standard) |
| **Config file** | client/vitest.config.ts |
| **Quick run command** | `cd client && npx vitest run src/features/coverLetters/utils/__tests__/detectUnfilledPlaceholders.test.ts --reporter=dot` |
| **Full suite command** | `cd client && npx vitest run --reporter=dot` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run quick command for affected test file
- **After every plan wave:** Run full suite command
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 125-01-01 | 01 | 1 | PER-05 | unit | `vitest run detectUnfilledPlaceholders` | W0 | pending |
| 125-01-02 | 01 | 1 | PER-04 | unit+component | `vitest run CoverLetterPreviewModal` | W0 | pending |
| 125-01-03 | 01 | 1 | PER-04 | unit | `vitest run renderHighlightedText` | W0 | pending |

*Status: pending · green · red · flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/coverLetters/utils/detectUnfilledPlaceholders.ts` — stubs for PER-05 validation
- [ ] `client/src/features/coverLetters/utils/__tests__/detectUnfilledPlaceholders.test.ts` — unit tests
- [ ] `client/src/features/coverLetters/components/CoverLetterPreviewModal.tsx` — main preview component
- [ ] `client/src/features/coverLetters/components/__tests__/CoverLetterPreviewModal.test.tsx` — component tests
- [ ] `client/src/features/coverLetters/components/__tests__/renderHighlightedText.test.ts` — helper function tests

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|------------------|
| Modal renders with correct styling | PER-04 | Visual inspection required | Open preview modal, verify styling matches MUI Dialog patterns |
| Red highlighting visible for unfilled | PER-04 | Visual inspection required | Create app without company, open preview, verify {{company}} appears in red |
| Close button returns to editing | PER-04 | UI interaction test | Click close, verify modal dismisses |

*If none: "All phase behaviors have automated verification."*

---

## Validation Sign-Off

- [ ] All tasks have automated verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
