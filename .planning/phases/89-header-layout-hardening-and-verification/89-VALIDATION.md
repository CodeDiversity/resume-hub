---
phase: 89
slug: header-layout-hardening-and-verification
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-15
---

# Phase 89 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest ^4.0.18 + @testing-library/react ^16.3.2 |
| **Config file** | client/vitest.config.ts |
| **Quick run command** | `npm run test:run` (client) |
| **Full suite command** | `npm run test:ci` (root) |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm run test:run` (subset of tests)
- **After every plan wave:** Run `npm run test:ci` (root)
- **Before `/gsd:verify-work:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 89-01-01 | 01 | 1 | FMT-03 | unit | `npm run test:run -- --grep "HeaderLayout"` | ⬜ pending |
| 89-01-02 | 01 | 1 | FMT-03 | unit | `npm run test:run -- --grep "header"` | ⬜ pending |
| 89-02-01 | 02 | 2 | FMT-03 | unit | `npm run test:run -- --grep "PdfHeader"` | ⬜ pending |
| 89-03-01 | 03 | 2 | FMT-03 | unit | `npm run test:run -- --grep "PublicHeader"` | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/resumes/components/templates/__tests__/HeaderLayout.test.tsx` — covers FMT-03 (long value wrapping)
- [ ] `client/src/features/resumes/components/resume-pdf/templates/__tests__/HeaderLayout.test.tsx` — covers FMT-03 (PDF)
- [ ] Update existing `HtmlTemplates.test.tsx` with long-value fixtures

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Visual PDF rendering | FMT-03 | Requires PDF visual inspection | Export PDF and visually verify long values wrap |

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
