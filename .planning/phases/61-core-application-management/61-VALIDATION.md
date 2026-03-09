---
phase: 61
slug: core-application-management
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-08
---

# Phase 61 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.0.18 |
| Config file | `client/vitest.config.ts` |
| Quick run command | `cd client && npm run test:run` |
| Full suite command | `cd client && npm run test:run -- --coverage` |
| Estimated runtime | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd client && npm run test:run`
- **After every plan wave:** Run `cd client && npm run test:run -- --coverage`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 61-01-01 | 01 | 1 | APP-01 | unit | `npm run test:run src/features/applications/components/ApplicationKanban.test.tsx` | ✅ | ⬜ pending |
| 61-01-02 | 01 | 1 | APP-02 | unit/integration | `npm run test:run src/features/applications/components/ApplicationKanban.test.tsx` | ⚠️ PARTIAL | ⬜ pending |
| 61-02-01 | 02 | 1 | APP-03 | unit | `npm run test:run src/features/applications/components/ApplicationList.test.tsx` | ❌ | ⬜ pending |
| 61-03-01 | 03 | 1 | APP-04 | unit | `npm run test:run src/features/applications/components/ApplicationForm.test.tsx` | ❌ | ⬜ pending |
| 61-03-02 | 03 | 1 | APP-05 | unit | `npm run test:run src/features/applications/components/ApplicationForm.test.tsx` | ❌ | ⬜ pending |
| 61-04-01 | 04 | 1 | APP-06 | unit | Covered by API tests + component tests | ❌ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/features/applications/components/__tests__/ApplicationList.test.tsx` — covers APP-03
- [ ] `src/features/applications/components/__tests__/ApplicationForm.test.tsx` — covers APP-04, APP-05
- [ ] Integration test for drag-drop stage update — covers APP-02 (partially)
- [ ] Confirm delete functionality works end-to-end

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Drag-drop feels snappy | APP-02 | UX preference, requires human judgment | Drop card, observe immediate visual feedback |
| Empty state guides users | All | UI/UX validation | Navigate to Applications page with no data, verify prompt appears |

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
