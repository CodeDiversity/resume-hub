---
phase: 67
slug: application-detail-integration
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-09
---

# Phase 67 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest + React Testing Library |
| **Config file** | client/vitest.config.ts |
| **Quick run command** | `cd client && npm run test:ci -- --run` |
| **Full suite command** | `cd client && npm run test:ci` |
| **Estimated runtime** | ~60 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd client && npm run test:ci -- --run`
- **After every plan wave:** Run `cd client && npm run test:ci`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 67-01-01 | 01 | 1 | IND-01 (Kanban badge) | unit | `npm run test:ci -- --run ApplicationKanban` | ✅ W0 | ⬜ pending |
| 67-01-02 | 01 | 1 | IND-01 (List view) | unit | `npm run test:ci -- --run ApplicationList` | ❌ W0 | ⬜ pending |
| 67-02-01 | 02 | 1 | IND-02 (Outcome badges) | unit | Already tested in InterviewCard | ✅ | ⬜ pending |
| 67-02-02 | 02 | 1 | IND-03 (Type icons) | unit | Already tested in InterviewCard | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/applications/components/__tests__/ApplicationList.test.tsx` — covers IND-01 for list view
- [ ] Update existing `ApplicationKanban.test.tsx` to test interview badge (IND-01)

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Badge position visual check | IND-01 | Visual UI placement | Check top-right corner of card in INTERVIEW stage |
| Modal header format | IND-01 | UI text verification | Verify "Interviews for {title} at {company}" format |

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

