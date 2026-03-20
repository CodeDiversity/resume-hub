---
phase: 93
slug: application-tracking-forms-validation
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-19
---

# Phase 93 — Validation Strategy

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
| 93-01-01 | 01 | 1 | APPV-01 | unit | `npm test` shared | ✅ | ⬜ pending |
| 93-01-02 | 01 | 1 | APPV-02 | unit | `npm test` shared | ✅ | ⬜ pending |
| 93-01-03 | 01 | 1 | APPV-03 | unit | `npm test` shared | ✅ | ⬜ pending |
| 93-01-04 | 01 | 1 | APPV-04 | unit | `npm test` shared | ✅ | ⬜ pending |
| 93-01-05 | 01 | 1 | APPV-05 | unit | `npm test` shared | ✅ | ⬜ pending |
| 93-01-06 | 01 | 1 | APPV-06 | unit | `npm test` shared | ✅ | ⬜ pending |
| 93-01-07 | 01 | 1 | APPV-07 | unit | `npm test` shared | ✅ | ⬜ pending |
| 93-01-08 | 01 | 1 | APPV-08 | unit | `npm test` shared | ✅ | ⬜ pending |
| 93-01-09 | 01 | 1 | APPV-09 | unit | `npm test` shared | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] Create unit tests in `shared/src/__tests__/forms/application-tracking.schema.test.ts` for APPV-01 through APPV-09
- [ ] Test JobSchema validates required fields company, title, dateFound (APPV-01, APPV-02, APPV-03)
- [ ] Test JobSchema validates URL format for jobUrl (APPV-04)
- [ ] Test ApplicationSchema validates required jobId (APPV-05)
- [ ] Test ApplicationSchema validates optional resumeId (APPV-06)
- [ ] Test ApplicationSchema validates stage enum (APPV-07)
- [ ] Test InterviewSchema validates required applicationId (APPV-08) - NOTE: gap found - applicationId not wired to form
- [ ] Test InterviewSchema validates date format for scheduledDate (APPV-09)

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| JobForm displays inline errors via MUI helperText | APPV-01 to APPV-04 | Requires UI interaction testing | Open JobForm, submit invalid data, verify helperText displays validation errors |
| ApplicationForm displays inline errors via MUI helperText | APPV-05 to APPV-07 | Requires UI interaction testing | Open ApplicationForm, submit invalid data, verify helperText displays validation errors |
| InterviewForm displays inline errors via MUI helperText | APPV-08, APPV-09 | Requires UI interaction testing | Open InterviewForm, submit invalid data, verify helperText displays validation errors |

*If none: "All phase behaviors have automated verification."*

---

## Known Gaps (from 93-VERIFICATION.md)

1. **Validation Mode Deviation**: All forms use `mode: 'onBlur'` instead of `mode: 'all'`. Documented as design decision following Phase 90-03 pattern.

2. **InterviewForm applicationId Not Wired**: InterviewForm has `applicationId` as required field in schema but the value is not passed to the form dialog. This is a functional bug that prevents form submission.

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
