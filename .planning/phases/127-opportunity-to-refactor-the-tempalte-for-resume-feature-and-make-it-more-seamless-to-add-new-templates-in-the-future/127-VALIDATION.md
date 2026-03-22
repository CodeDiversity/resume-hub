---
phase: 127
slug: opportunity-to-refactor-the-tempalte-for-resume-feature-and-make-it-more-seamless-to-add-new-templates-in-the-future
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-22
---

# Phase 127 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest |
| **Config file** | `client/vitest.config.ts` |
| **Quick run command** | `cd client && npx vitest run --reporter=verbose src/features/resumes/utils/templateRegistry.test.ts` |
| **Full suite command** | `cd client && npx vitest run --coverage` |
| **Estimated runtime** | ~60 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd client && npx vitest run --reporter=verbose` (full suite, < 2 min expected)
- **After every plan wave:** Full suite with coverage
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 120 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 127-01-01 | 01 | 1 | N/A | unit | `vitest run src/features/resumes/utils/templateRegistry.test.ts` | ✅ | ⬜ pending |
| 127-01-02 | 01 | 1 | N/A | unit | `vitest run src/features/resumes/components/build-resume/__tests__/TemplateGallery.test.tsx` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/resumes/utils/templateProps.ts` — TemplateProps and TemplateDefinition types (moved from templateRegistry.ts)
- [ ] `client/src/features/resumes/utils/templateRegistry.test.ts` — Update tests for refactored registry (remove `htmlTemplateRegistry` references, update for new structure)
- [ ] `client/src/features/resumes/components/build-resume/__tests__/TemplateGallery.test.tsx` — Update to not rely on hardcoded TEMPLATES array
- [ ] `client/src/features/resumes/components/build-resume/TemplatePreview.tsx` — Update to use dynamic lookup instead of hardcoded switch

*Existing infrastructure: vitest already installed in client/*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| TemplatePreview renders correct template | N/A | Requires visual confirmation of preview pane | Load resume builder, select each template, verify preview matches expected styling |
| PDF export produces valid output | N/A | PDF rendering varies by browser | Export each template as PDF, verify no truncation/overflow |

---

## Migration Checkpoint Tests (per template)

| Checkpoint | Verify | Command |
|------------|--------|---------|
| Classic migrated | `templateDefinitions` includes Classic, TemplateGallery renders it | `vitest run` full suite |
| Modern migrated | TemplateGallery renders Modern without hardcoded entry | `vitest run` full suite |
| Minimal migrated | TemplateGallery renders Minimal | `vitest run` full suite |
| TwoColumn migrated | TemplateGallery renders TwoColumn | `vitest run` full suite |
| Executive migrated | TemplateGallery renders Executive | `vitest run` full suite |
| Bold migrated | TemplateGallery renders Bold | `vitest run` full suite |
| Old files removed | App still functional after flat file deletion | `vitest run && npm run build` |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 120s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
