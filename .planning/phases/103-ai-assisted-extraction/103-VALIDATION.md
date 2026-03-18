---
phase: 103
slug: ai-assisted-extraction
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-18
---

# Phase 103 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Jest (server) / Vitest (client) |
| **Config file** | server/jest.config.js, client/vite.config.ts |
| **Quick run command** | `cd server && npm test -- --testPathPattern=parser` |
| **Full suite command** | `cd server && npm test && cd ../client && npm test` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd server && npm test -- --testPathPattern=parser`
- **After every plan wave:** Run `cd server && npm test && cd ../client && npm test`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 103-01-01 | 01 | 1 | JIMP-07 | unit | `npm test -- --testPathPattern=parser` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `server/src/parser/parser.service.ts` — add AI extraction method with confidence scoring
- [ ] `server/src/parser/parser.controller.ts` — extend endpoint for AI flag

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| AI-first flow in modal | JIMP-07 | Requires browser interaction | Open modal, enable AI, extract job, verify AI path runs |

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
