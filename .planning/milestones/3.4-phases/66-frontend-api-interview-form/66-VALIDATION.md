---
phase: 66
slug: frontend-api-interview-form
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-09
---

# Phase 66 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Jest (via Vitest or Jest in client/) |
| **Config file** | client/vitest.config.ts or client/jest.config.js |
| **Quick run command** | `cd client && npm run test -- --run` |
| **Full suite command** | `cd client && npm run test -- --run --coverage` |
| **Estimated runtime** | ~60 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd client && npm run test -- --run`
- **After every plan wave:** Run `cd client && npm run test -- --run --coverage`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 66-01-01 | 01 | 1 | INTCRUD-04 | unit | `npm run test -- --run` | ⬜ pending |
| 66-01-02 | 01 | 1 | INTCRUD-02 | unit | `npm run test -- --run` | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] Install @mui/x-date-pickers and dayjs (DateTimePicker dependencies)
- [ ] Create interviewsApi RTK Query slice (client/src/features/applications/api/interviewsApi.ts)
- [ ] Create test stubs for new components

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Modal opens on "Add Interview" click | INTCRUD-04 | UI interaction | Click "Add Interview" button, verify modal opens |
| Card list displays correctly | INTCRUD-04 | Visual verification | Verify cards show round number, type, date, outcome |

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

