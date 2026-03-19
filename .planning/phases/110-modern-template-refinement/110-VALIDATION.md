---
phase: 110
slug: modern-template-refinement
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-19
---

# Phase 110 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.0.18 |
| **Config file** | client/vitest.config.ts |
| **Quick run command** | `npm test -- --run client/src/features/resumes/components/ResumePDF.test.tsx` |
| **Full suite command** | `npm test -- --run` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run affected tests only
- **After every plan wave:** Full vitest suite (`npm test -- --run`)
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 110-01-01 | 01 | 1 | TPL-01 | unit | `ResumePDF.test.tsx` (add modern-specific assertion) | No - needs new test | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/resumes/components/resume-pdf/templates/__tests__/ModernTemplate.test.tsx` — covers TPL-01 assertions
- [ ] `client/src/test/setup.ts` — shared test setup (already exists)
- [ ] Framework install: All dependencies already present

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Modern template header has no "Resume Snapshot" label | TPL-01 | Visual assertion — text removal check | Check ModernTemplate.tsx lines 37-39 label removed |
| Contact pills render with consistent outlined styling | TPL-01 | Visual check — pill styling | Verify outline-only pills match design |
| Section headings show typographic hierarchy | TPL-01 | Visual check — underline styling | Verify accent underline on section headings |
| Section spacing consistent | TPL-01 | Visual check — PDF layout | Verify uniform spacing throughout |
| Modern template looks cohesive | TPL-01 | Visual smoke test | Playwright screenshot comparison |

*If none: "All phase behaviors have automated verification."*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending / approved YYYY-MM-DD
