---
phase: 90
slug: shared-validation-infrastructure
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-16
---

# Phase 90 — Validation Strategy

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
| 90-01-01 | 01 | 1 | FVAL-01 | unit | `npm test` shared | ⬜ pending |
| 90-01-02 | 01 | 1 | FVAL-02 | unit | `npm test` server | ⬜ pending |
| 90-02-01 | 02 | 1 | FVAL-03 | e2e | vitest UI check | ⬜ pending |
| 90-02-02 | 02 | 1 | FVAL-04 | e2e | vitest UI check | ⬜ pending |
| 90-03-01 | 03 | 1 | FVAL-05 | unit | `npm test` server | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] Create Zod schema tests in `shared/src/__tests__/validation/` for FVAL-01
- [ ] Create API validation tests in `server/src/__tests__/validation/` for FVAL-02
- [ ] Create form error handling tests for FVAL-03, FVAL-04, FVAL-05

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Form errors clear on typing | FVAL-03 | Requires UI interaction testing | Open form, enter invalid data, submit, verify errors show, type in field, verify errors clear |
| Show all errors on submit | FVAL-04 | Requires UI interaction testing | Submit form with multiple invalid fields, verify all errors display |
| Error message clarity | FVAL-05 | UX verification | Submit invalid data, verify errors are user-friendly |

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