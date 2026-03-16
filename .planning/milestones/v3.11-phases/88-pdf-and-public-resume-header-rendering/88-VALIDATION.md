---
phase: 88
slug: pdf-and-public-resume-header-rendering
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-15
---

# Phase 88 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Jest (existing project infrastructure) |
| **Config file** | `client/jest.config.js`, `server/jest.config.js` |
| **Quick run command** | `cd client && npm test -- --testPathPattern="resumes" --passWithNoTests` |
| **Full suite command** | `cd client && npm test` (server tests if relevant) |
| **Estimated runtime** | ~30-60 seconds |

---

## Sampling Rate

- **After every task commit:** Run quick test command for resumes
- **After every plan wave:** Run full suite
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 88-01-01 | 01 | 1 | REND-02 | unit/e2e | `npm test -- --testPathPattern="PublicResume"` | ✅ | ⬜ pending |
| 88-01-02 | 01 | 1 | REND-03 | unit/e2e | `npm test -- --testPathPattern="ResumePDF"` | ✅ | ⬜ pending |
| 88-01-03 | 01 | 1 | REND-04 | unit/e2e | `npm test -- --testPathPattern="templates"` | ✅ | ⬜ pending |
| 88-02-01 | 02 | 1 | REND-02 | unit/e2e | `npm test -- --testPathPattern="PublicResume"` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] Verify existing test coverage for PublicResumeView component
- [ ] Verify existing test coverage for ResumePDF component
- [ ] Verify existing test coverage for template rendering

*Existing infrastructure covers all phase requirements.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| PDF clickable links (mailto:, tel:, URL) | REND-02 | PDF link rendering requires PDF viewer verification | Export PDF, open in viewer, click each link |
| Public resume header rendering | REND-03 | Visual verification needed | View public resume, verify header matches builder |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
