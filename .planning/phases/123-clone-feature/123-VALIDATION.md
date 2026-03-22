---
phase: 123
slug: clone-feature
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-22
---

# Phase 123 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest (client), Jest (server) |
| **Config file** | vitest.config.ts (client), jest.config.js or package.json (server) |
| **Quick run command** | `npm test -- --run client/src/features/coverLetters/__tests__/coverLetterTemplatesApi.test.ts` |
| **Full suite command** | `npm test -- --run` (client) / `npm test` (server) |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run affected test files only
- **After every plan wave:** Full client + server test suite
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 123-01-01 | 01 | 1 | CL-05 | unit | `npx vitest run TemplateTable.tsx --testNamePattern="clone"` | yes | ⬜ pending |
| 123-01-02 | 01 | 1 | CL-05 | unit | `npx vitest run coverLetterTemplatesApi.test.ts --testNamePattern="clone"` | yes | ⬜ pending |
| 123-02-01 | 02 | 2 | CL-05 | unit | `npx vitest run cover-letter-templates.service.spec.ts --testNamePattern="clone"` | yes | ⬜ pending |
| 123-02-02 | 02 | 2 | CL-05 | unit | `npx vitest run TemplateFormDialog --testNamePattern="clone"` | no | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/coverLetters/components/__tests__/TemplateTable.test.tsx` — Clone button render test
- [ ] `client/src/features/coverLetters/components/__tests__/TemplateFormDialog.test.tsx` — Clone mode pre-fill and save-as-create test
- [ ] `server/src/cover-letter-templates/__tests__/cover-letter-templates.service.spec.ts` — Add clone describe block with it.todo cases

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Clone button visually aligned between Edit and Delete | CL-05 | Visual layout verification | Open browser, navigate to template list, verify clone button position |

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
