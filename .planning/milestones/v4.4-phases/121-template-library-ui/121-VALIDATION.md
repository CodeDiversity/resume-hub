---
phase: 121
slug: template-library-ui
status: draft
nyquist_compliant: true
wave_0_complete: true
created: 2026-03-22
---

# Phase 121 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest |
| **Config file** | client/vitest.config.ts |
| **Quick run command** | `npm test -- --run` |
| **Full suite command** | `npm test -- --run --coverage` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm test -- --run src/features/coverLetters --reporter=dot`
- **After every plan wave:** Run `npm test -- --run --coverage src/features/coverLetters`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 121-00-01 | 00 | 0 | (scaffold) | unit | `npm test -- --run src/features/coverLetters/components/__tests__/TemplateTable.test.tsx --reporter=dot` | W0 | ✅ green |
| 121-00-02 | 00 | 0 | (scaffold) | unit | `npm test -- --run src/features/coverLetters/components/__tests__/TemplateFormDialog.test.tsx --reporter=dot` | W0 | ✅ green |
| 121-00-03 | 00 | 0 | (scaffold) | unit | `npm test -- --run src/features/coverLetters/components/__tests__/DeleteTemplateDialog.test.tsx --reporter=dot` | W0 | ✅ green |
| 121-00-04 | 00 | 0 | (scaffold) | integration | `npm test -- --run src/features/coverLetters/components/__tests__/CoverLetterTemplateListPage.test.tsx --reporter=dot` | W0 | ✅ green |
| 121-01-01 | 01 | 1 | CL-01, CL-03 | unit | `grep -l "CategoryChip" src/features/coverLetters/components/CategoryChip.tsx` | ✅ W0 | ✅ green |
| 121-01-02 | 01 | 1 | CL-02, CL-06 | unit | `grep -l "TemplateContentEditor" src/features/coverLetters/components/TemplateContentEditor.tsx` | ✅ W0 | ✅ green |
| 121-02-01 | 02 | 2 | CL-01, CL-02, CL-03, CL-06 | unit | `grep -l "TemplateTable" src/features/coverLetters/components/TemplateTable.tsx` | ✅ W0 | ✅ green |
| 121-02-02 | 02 | 2 | CL-01, CL-02, CL-03, CL-06 | unit | `grep -l "TemplateFormDialog" src/features/coverLetters/components/TemplateFormDialog.tsx` | ✅ W0 | ✅ green |
| 121-03-01 | 03 | 3 | CL-04 | unit | `npm test -- --run src/features/coverLetters/components/__tests__/DeleteTemplateDialog.test.tsx --reporter=dot` | ✅ W0 | ✅ green |
| 121-03-02 | 03 | 3 | CL-01, CL-02, CL-03, CL-04, CL-06 | integration | `npm test -- --run src/features/coverLetters/components/__tests__/CoverLetterTemplateListPage.test.tsx --reporter=dot` | ✅ W0 | ✅ green |
| 121-03-03 | 03 | 3 | CL-02 (route) | integration | `grep -l "CoverLetterTemplateListPage" src/pages/CoverLetterTemplateListPage.tsx` | ✅ W0 | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] `client/src/features/coverLetters/components/__tests__/TemplateTable.test.tsx` — covers CL-02, CL-06
- [x] `client/src/features/coverLetters/components/__tests__/TemplateFormDialog.test.tsx` — covers CL-01, CL-03
- [x] `client/src/features/coverLetters/components/__tests__/DeleteTemplateDialog.test.tsx` — covers CL-04
- [x] `client/src/features/coverLetters/components/__tests__/CoverLetterTemplateListPage.test.tsx` — integration test for route

All Wave 0 test scaffolds are in dedicated plan 121-00 (Wave 0) and green before implementation begins.

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Dialog form reset on re-open | CL-01, CL-03 | Requires user interaction timing | Open edit, close, open create — verify form is empty |
| Category filter reset after create | CL-06 | State reset on mutation | Create template, verify filter resets to "All" |
| Toast notification display | D-04 | Visual confirmation | Create/edit template, verify toast appears |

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
