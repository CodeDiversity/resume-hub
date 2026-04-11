---
phase: 139
slug: auto-organize
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-26
---

# Phase 139 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest + React Testing Library |
| **Config file** | `client/vitest.config.ts` |
| **Quick run command** | `npm test -- --run --reporter=verbose --testPathPattern="OrganizeSectionsStep"` |
| **Full suite command** | `npm test -- --run --reporter=verbose` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run quick run command for affected test files
- **After every plan wave:** Run full suite command
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 139-01-01 | 01 | 1 | ORG-01 | unit | `vitest run --testNamePattern="default section order"` | W0 needed | pending |
| 139-01-02 | 01 | 1 | ORG-03 | unit | `vitest run --testNamePattern="drag reorder"` | W0 needed | pending |

*Status: pending · green · red · flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/resumes/components/build-resume/steps/__tests__/OrganizeSectionsStep.test.tsx` — covers ORG-01, ORG-03
- [ ] Framework install: already present in `client/package.json`

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Drag handle accessibility | ORG-03 | Requires browser interaction | Tab to drag handle, verify focus ring + cursor:grab |

*If none: "All phase behaviors have automated verification."*

---

## Validation Sign-Off

- [ ] All tasks have automated verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
