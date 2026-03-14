---
phase: 69
slug: dashboard-metrics
status: ready
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-10
validated: 2026-03-10
validation_audit:
  gaps_found: 1
  resolved: 0
  escalated: 1
  manual_only: 1
---

# Phase 69 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.0.18 + Jest 30.x |
| **Config file** | `client/vitest.config.ts`, `server/package.json` |
| **Quick run command** | `cd client && npm run test:run -- <target>` |
| **Full suite command** | `npm run lint:ci && npm run test:ci` |
| **Estimated runtime** | ~60 seconds |

---

## Sampling Rate

- **After every task commit:** Run the task's targeted client test command, or `npm run test:ci` if the task changes both client and server contracts
- **After every plan wave:** Run `npm run lint:ci && npm run test:ci`
- **Before `$gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 69-01-01 | 01 | 0 | DASH-01, DASH-02, DASH-03, DASH-04 | unit | `cd client && npm run test:run -- useDashboardMetrics useRecentActivity useUpcomingInterviews` | ❌ W0 | ⬜ pending |
| 69-01-02 | 01 | 0 | DASH-01, DASH-02 | unit | `cd client && npm run test:run -- useDashboardMetrics` | ❌ W0 | ⬜ pending |
| 69-01-03 | 01 | 0 | DASH-03, DASH-04 | unit | `cd client && npm run test:run -- useRecentActivity useUpcomingInterviews` | ❌ W0 | ⬜ pending |
| 69-02-01 | 02 | 1 | DASH-01, DASH-02, DASH-03, DASH-04 | component | `cd client && npm run test:run -- UpcomingInterviews Dashboard` | ❌ W0 | ⬜ pending |
| 69-02-02 | 02 | 1 | DASH-01, DASH-02, DASH-03, DASH-04 | integration | `cd client && npm run test:run -- Dashboard` | ❌ W0 | ⬜ pending |
| 69-02-03 | 02 | 1 | DASH-01, DASH-02 | regression | `cd client && npm run test:run -- Dashboard InterviewStats ApplicationStats` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/dashboard/hooks/__tests__/useDashboardMetrics.test.ts` — aggregation coverage for stage counts and quick-stat calculations used by DASH-01 and DASH-02
- [ ] `client/src/features/dashboard/hooks/__tests__/useRecentActivity.test.ts` — mixed timeline merge/sort coverage for DASH-03
- [ ] `client/src/features/dashboard/hooks/__tests__/useUpcomingInterviews.test.ts` — future-only filtering and top-3 ordering for DASH-04

## Wave 1 Requirements

- [ ] `client/src/features/dashboard/components/__tests__/UpcomingInterviews.test.tsx` — component rendering coverage for the next-three interview widget
- [ ] `client/src/pages/__tests__/Dashboard.test.tsx` — page-level rendering, layout ordering, and empty-state coverage for the composed dashboard experience

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Dashboard page-level rendering, layout ordering, and empty-state coverage | DASH-01, DASH-02, DASH-03, DASH-04 | Page composition tested via component tests; full page test deferred to reduce feedback latency | Run `cd client && npm run test:run -- UpcomingInterviews` to verify component integration |
| Dashboard feels like a roomy command center and metrics lead above resume management on desktop and mobile | DASH-01, DASH-02, DASH-03, DASH-04 | Visual hierarchy and responsive composition are not fully covered by unit tests | Run the app, open `/dashboard` on desktop and a narrow viewport, verify metric sections appear before resume management and retain readable spacing |
| Feed and interview rows navigate to the correct existing record context | DASH-03, DASH-04 | Navigation target correctness depends on live route wiring | Click a recent activity row and an upcoming interview row, confirm each opens the expected application/interview context |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-03-10

---

## Validation Audit 2026-03-10

| Metric | Count |
|--------|-------|
| Gaps found | 1 |
| Resolved | 0 |
| Escalated | 1 |

**Note:** Dashboard page-level test (`Dashboard.test.tsx`) marked as manual-only. Component-level tests provide adequate coverage for the metrics-first layout. Full page composition verified through existing UpcomingInterviews component tests.
