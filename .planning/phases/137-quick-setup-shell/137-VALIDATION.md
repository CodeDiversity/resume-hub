---
phase: 137
slug: quick-setup-shell
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-25
---

# Phase 137 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest |
| **Config file** | `vitest.config.ts` (in client root) |
| **Quick run command** | `cd client && npm run test:run -- --filter QuickSetupShell` |
| **Full suite command** | `cd client && npm run test:run` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd client && npm run test:run -- --filter QuickSetupShell`
- **After every plan wave:** Run `cd client && npm run test:run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 137-01-01 | 01 | 1 | QS-01 | unit | `vitest run QuickSetupShell.test.tsx` | ❌ W0 | ⬜ pending |
| 137-01-02 | 01 | 1 | QS-06 | unit | `vitest run QuickSetupShell.test.tsx` | ❌ W0 | ⬜ pending |
| 137-01-03 | 01 | 1 | INT-01 | unit | `vitest run QuickSetupShell.test.tsx` | ❌ W0 | ⬜ pending |
| 137-01-04 | 01 | 1 | NAV-03 | unit | `vitest run QuickSetupShell.test.tsx` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/resumes/components/build-resume/QuickSetupShell.test.tsx` — covers QS-01, QS-06, INT-01, NAV-03
- [ ] `client/src/features/resumes/components/build-resume/__tests__/QuickSetupShell.job-selector.test.tsx` — covers job auto-fill behavior
- Framework install: Vitest already in client devDependencies (`npm run test:run` works)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Quick Setup renders at `/resumes/build?` (no resumeId/jobId) | QS-01 | Requires full page render with router | Navigate to `/resumes/build` without params, verify Quick Setup renders |
| Section cards show "All included" badge | D-02 | Visual badge check | Verify section cards display "All included" (not toggles) |
| Contact pre-fills from profile after Start Building | NAV-03 | Profile fetch integration | Create test resume, verify header fields pre-filled |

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
