---
phase: 57
slug: legacy-path-removal-parity-hardening
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-07
---

# Phase 57 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest (client) + Jest (server) |
| **Config file** | `client/vitest.config.ts`, `server/jest.config.js` |
| **Quick run command** | `cd client && npm run test:run -- --runInBand src/features/jobs/components/__tests__/JobAnalysisView.test.tsx src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.test.tsx` |
| **Full suite command** | `npm run lint:ci && npm run test:ci` |
| **Estimated runtime** | ~180 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd client && npm run test:run -- --runInBand src/features/jobs/components/__tests__/JobAnalysisView.test.tsx src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.test.tsx`
- **After every plan wave:** Run `npm run lint:ci && npm run test:ci`
- **Before `$gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 180 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 57-01-01 | 01 | 1 | ACTN-02 | integration | `cd client && npm run test:run -- --runInBand src/features/jobs/components/__tests__/JobAnalysisView.test.tsx src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.test.tsx` | ✅ | ⬜ pending |
| 57-02-01 | 02 | 2 | ACTN-02 | e2e/regression | `npm run test:ci` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/jobs/components/__tests__/JobAnalysisView.tailoring-handoff.test.tsx` — add dedicated handoff continuity coverage for ACTN-02
- [ ] `client/src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.job-context.test.tsx` — add reload/context restoration coverage
- [ ] `client/src/features/resumes/components/build-resume/__tests__/TailoringPanel.handoff.test.tsx` — add recommendation-to-tailoring continuity coverage

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Analysis to tailoring handoff preserves user intent and visible context | ACTN-02 | Cross-page continuity and UX affordances are best validated interactively | From `/jobs/:id/analysis`, trigger all tailoring entry actions, confirm builder opens with same job context and expected action state, refresh builder, and verify context is preserved |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 180s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
