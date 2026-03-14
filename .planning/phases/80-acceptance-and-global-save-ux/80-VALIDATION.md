---
phase: 80
slug: acceptance-and-global-save-ux
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-14
---

# Phase 80 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Playwright |
| **Config file** | client/tests/visual/*.spec.ts |
| **Quick run command** | `npx playwright test client/tests/visual/ --grep "ai-rewrite\|accept"` |
| **Full suite command** | `npx playwright test client/tests/visual/` |
| **Estimated runtime** | ~60 seconds |

---

## Sampling Rate

- **After every task commit:** Run quick visual test for dialog components
- **After every plan wave:** Run full visual test suite
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 80-01-01 | 01 | 1 | AI-08 | E2E/Visual | `npx playwright test client/tests/visual/ --grep "accept"` | ❌ W0 | ⬜ pending |
| 80-01-02 | 01 | 1 | AI-10 | E2E/Visual | `npx playwright test client/tests/visual/ --grep "draft"` | ❌ W0 | ⬜ pending |
| 80-02-01 | 02 | 1 | AI-10 | E2E/Visual | `npx playwright test client/tests/visual/ --grep "saved-marker"` | ❌ W0 | ⬜ pending |
| 80-03-01 | 03 | 2 | AI-08, AI-10 | E2E/Visual | `npx playwright test client/tests/visual/ --grep "error"` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/tests/visual/phase80-ai-rewrite-accept.spec.ts` — E2E tests for accept -> confirm -> save flow (AI-08)
- [ ] `client/tests/visual/phase80-draft-saved-markers.spec.ts` — Visual tests for draft/saved markers (AI-10)
- [ ] `client/tests/visual/phase80-error-handling.spec.ts` — Error UX tests (AI-08, AI-10)
- [ ] Existing Playwright framework — Already installed

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Accessibility of confirmation dialog | AI-08 | Requires keyboard navigation testing | Tab through dialog, verify focus trap |
| Snackbar message readability | AI-10 | Visual confirmation | Verify snackbar text is readable and not truncated |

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

