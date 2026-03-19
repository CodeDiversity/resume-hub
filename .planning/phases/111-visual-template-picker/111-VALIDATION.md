---
phase: 111
slug: visual-template-picker
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-19
---

# Phase 111 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest |
| **Config file** | client/vitest.config.ts |
| **Quick run command** | `cd client && npx vitest run src/features/resumes/components/build-resume/__tests__/TemplateGallery.test.tsx` |
| **Full suite command** | `cd client && npx vitest run src/features/resumes/components/build-resume/` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run quick command for affected tests
- **After every plan wave:** Run full suite command
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 111-01-01 | 01 | 1 | TPL-02 | unit | `grep -l "SAMPLE_RESUME_DATA" client/src/features/resumes/components/build-resume/templatePreviewData.ts` | ✅ W0 | ⬜ pending |
| 111-01-02 | 01 | 1 | TPL-02 | unit | `grep -l "TemplatePreview" client/src/features/resumes/components/build-resume/TemplatePreview.tsx` | ✅ W0 | ⬜ pending |
| 111-01-03 | 01 | 1 | TPL-02 | manual | Human verification checkpoint | N/A | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/resumes/components/build-resume/__tests__/TemplateGallery.test.tsx` — Update existing tests to work with new rendered preview components (may need mocking of ModernHtml/ClassicHtml/MinimalHtml)
- [ ] `client/src/features/resumes/components/build-resume/TemplatePreview.test.tsx` — New test file for TemplatePreview component

*Existing infrastructure (Vitest + @testing-library/react) covers all phase requirements.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Template preview renders correctly at reduced scale | TPL-02 | Visual rendering at scale requires human eye | Navigate to ReviewExportStep, verify previews show actual template layout |
| Hover interaction (scale + shadow) | TPL-02 | CSS interaction effects | Hover over template preview, verify visual feedback |
| Click opens modal with full preview | TPL-02 | Dialog rendering | Click template preview, verify modal opens with full-size template |
| Responsive layout on mobile | TPL-02 | Responsive breakpoints | Resize to mobile viewport, verify vertical stack layout |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
