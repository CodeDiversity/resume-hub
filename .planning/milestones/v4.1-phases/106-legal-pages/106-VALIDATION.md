---
phase: 106
slug: legal-pages
status: validated
nyquist_compliant: true
wave_0_complete: true
created: 2026-03-18
validated: 2026-03-18
---

# Phase 106 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest |
| **Config file** | `client/vitest.config.ts` |
| **Quick run command** | `cd client && npm run test:run -- Legal` |
| **Full suite command** | `npm run test:ci` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run the relevant targeted legal test file with `cd client && npm run test:run -- <legal test file>`
- **After every plan wave:** Run `npm run lint:ci` and `npm run test:ci`
- **Before `$gsd-verify-work`:** Root lint and CI tests must both be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 106-01-01 | 01 | 1 | LEG-01 | integration | `cd client && npm run test:run -- LegalRoutes.test.tsx` | ❌ W0 | ⬜ pending |
| 106-01-02 | 01 | 1 | LEG-02 | integration | `cd client && npm run test:run -- LegalRoutes.test.tsx` | ❌ W0 | ⬜ pending |
| 106-01-03 | 01 | 1 | LEG-01, LEG-02 | component | `cd client && npm run test:run -- LegalPageLayout.test.tsx` | ❌ W0 | ⬜ pending |
| 106-02-01 | 02 | 1 | LEG-03 | component | `cd client && npm run test:run -- LegalFooter.test.tsx` | ❌ W0 | ⬜ pending |
| 106-02-02 | 02 | 1 | LEG-03, LEG-04 | integration | `cd client && npm run test:run -- LegalRoutes.test.tsx` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/pages/__tests__/LegalRoutes.test.tsx` — route reachability and public access assertions for LEG-01, LEG-02, LEG-04
- [ ] `client/src/features/legal/__tests__/LegalPageLayout.test.tsx` — accordion rendering and navigation affordance assertions
- [ ] `client/src/features/legal/__tests__/LegalFooter.test.tsx` — footer link targets and shell rendering assertions

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Final visual fit against landing-page styling expectations | LEG-01, LEG-02, LEG-03 | Styling harmony is subjective beyond semantic token assertions | Open `/privacy` and `/terms` on desktop and mobile, confirm clean full-page presentation and unobtrusive footer styling |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 30s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** ✅ validated 2026-03-18
