---
phase: 126
slug: pdf-generation
status: draft
nyquist_compliant: true
wave_0_complete: true
created: 2026-03-22
---

# Phase 126 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest |
| **Config file** | `vitest.config.ts` (existing) |
| **Quick run command** | `npm test -- --run src/__tests__/coverLetterPDF` |
| **Full suite command** | `npm test -- --run` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm test -- --run src/__tests__/coverLetterPDF`
- **After every plan wave:** Run `npm test -- --run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 126-01-00 | 01 | 0 | PDF-01 | scaffold | `ls test files exist` | N/A | ⬜ pending |
| 126-01-01 | 01 | 1 | PDF-01 | unit | `npm test -- --run src/__tests__/coverLetterPDF` | ✅ W0 | ⬜ pending |
| 126-01-02 | 01 | 1 | PDF-01 | unit | `npm test -- --run src/__tests__/coverLetterPDF` | ✅ W0 | ⬜ pending |
| 126-01-03 | 01 | 1 | PDF-01 | unit | `npm test -- --run src/__tests__/coverLetterPDF` | ✅ W0 | ⬜ pending |
| 126-01-04 | 01 | 1 | PDF-01 | unit | `npm test -- --run src/__tests__/coverLetterPDF` | N/A | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] `src/__tests__/coverLetterPDF/` — test stubs for CoverLetterPDF, CoverLetterPDFTheme, downloadCoverLetterPDF (created in Task 0)
- [x] `vitest.config.ts` — verify coverage enabled if not present
- [x] `src/__tests__/` — ensure directory exists before task execution

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| PDF visually matches resume template theme | PDF-02 | Visual comparison requires human judgment | Compare PDF output to paired resume PDF |
| ATS-friendly structure verification | PDF-03 | Requires parsing PDF content structure | Use ATS scan tool or pdfplumber to verify text extraction |

*If none: "All phase behaviors have automated verification."*

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 30s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
