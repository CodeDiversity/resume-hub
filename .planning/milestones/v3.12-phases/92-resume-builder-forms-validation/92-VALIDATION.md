---
phase: 92
slug: resume-builder-forms-validation
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-19
---

# Phase 92 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Jest 29.x (server, shared), Vitest 4.x (client) |
| **Config file** | server/jest.config.js, shared/jest.config.js, client/vitest.config.ts |
| **Quick run command** | `npm run test -- --passWithNoTests` (server), `npm run test` (client) |
| **Full suite command** | `npm run test:ci` (root) |
| **Estimated runtime** | ~60 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd server && npm test -- --passWithNoTests` (affected packages)
- **After every plan wave:** Run `npm run test:ci` (full suite)
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 92-01-01 | 01 | 1 | RESMV-01 | unit | `npm test` shared | ✅ | ⬜ pending |
| 92-01-02 | 01 | 1 | RESMV-02 | unit | `npm test` shared | ✅ | ⬜ pending |
| 92-01-03 | 01 | 1 | RESMV-03 | unit | `npm test` shared | ✅ | ⬜ pending |
| 92-01-04 | 01 | 1 | RESMV-04 | unit | `npm test` shared | ✅ | ⬜ pending |
| 92-01-05 | 01 | 1 | RESMV-05 | unit | `npm test` shared | ✅ | ⬜ pending |
| 92-01-06 | 01 | 1 | RESMV-06 | unit | `npm test` shared | ✅ | ⬜ pending |
| 92-01-07 | 01 | 1 | RESMV-07 | unit | `npm test` shared | ✅ | ⬜ pending |
| 92-01-08 | 01 | 1 | RESMV-08 | unit | `npm test` shared | ✅ | ⬜ pending |
| 92-01-09 | 01 | 1 | RESMV-09 | unit | `npm test` shared | ✅ | ⬜ pending |
| 92-01-10 | 01 | 1 | RESMV-10 | unit | `npm test` shared | ✅ | ⬜ pending |
| 92-01-11 | 01 | 1 | RESMV-11 | unit | `npm test` shared | ✅ | ⬜ pending |
| 92-01-12 | 01 | 1 | RESMV-12 | unit | `npm test` shared | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] Create unit tests in `shared/src/__tests__/forms/resume.schema.test.ts` for RESMV-01 through RESMV-12
- [ ] Test WorkHistorySchema validates required fields company, title, startDate (RESMV-01)
- [ ] Test WorkHistorySchema date range validation (end >= start) (RESMV-02)
- [ ] Test ProjectSchema validates required fields name, description (RESMV-04)
- [ ] Test ProjectSchema date range validation (RESMV-05)
- [ ] Test EducationSchema validates required fields institution, degree, fieldOfStudy (RESMV-07)
- [ ] Test EducationSchema date range validation (RESMV-08)
- [ ] Test TrainingSchema validates required fields courseName, provider (RESMV-10)
- [ ] Test TrainingSchema date format validation (RESMV-11)

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| WorkHistoryForm MUI helperText displays errors | RESMV-03 | Requires UI interaction testing | Open WorkHistoryForm, submit invalid data, verify helperText displays validation errors |
| ProjectForm MUI helperText displays errors | RESMV-06 | Requires UI interaction testing | Open ProjectForm, submit invalid data, verify helperText displays validation errors |
| EducationForm MUI helperText displays errors | RESMV-09 | Requires UI interaction testing | Open EducationForm, submit invalid data, verify helperText displays validation errors |
| TrainingForm MUI helperText displays errors | RESMV-12 | Requires UI interaction testing | Open TrainingForm, submit invalid data, verify helperText displays validation errors |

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
