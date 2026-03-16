---
phase: 97
slug: phone-format-validation
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-03-16
---

# Phase 97 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest |
| **Config file** | shared/vitest.config.ts |
| **Quick run command** | `npm test -- --run shared/src/forms/profile.schema.spec.ts` |
| **Full suite command** | `npm test -- --run` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm test -- --run shared/src/forms/profile.schema.spec.ts`
- **After every plan wave:** Run `npm test -- --run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 97-01-01 | 01 | 1 | PROFV-05 | unit | `npm test -- --run shared/src/forms/profile.schema.spec.ts` | ✅ | ⬜ pending |
| 97-01-02 | 01 | 1 | PROFV-05 | unit | `npm test -- --run shared/src/forms/profile.schema.spec.ts` | ⬜ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `shared/src/forms/profile.schema.spec.ts` — test file for phone validation (create if missing)

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| User sees phone validation error in ProfilePage | PROFV-05 | ProfilePage already wired with zodResolver | Enter invalid phone in ProfilePage, verify error displays |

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