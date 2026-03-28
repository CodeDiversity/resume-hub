---
phase: 136
slug: workflowprogressrail-spacing-reduction
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-28
---

# Phase 136 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Manual verification only |
| **Config file** | none — UI spacing verification |
| **Quick run command** | N/A |
| **Full suite command** | N/A |
| **Estimated runtime** | N/A |

---

## Sampling Rate

- **After every task commit:** Manual visual verification at 768px viewport
- **After every plan wave:** Browser verification at 768px screen
- **Before `/gsd:verify-work`:** Manual verification must confirm all 4 criteria
- **Max feedback latency:** Immediate (manual)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Manual Verification |
|---------|------|------|-------------|-----------|---------------------|
| 136-01-01 | 01 | 1 | UI-01, UI-02, UI-03 | Visual | Inspect WorkflowProgressRail at 768px |

*Status:⬜ pending · ✅ green · ❌ red · ⚠️ needs review*

---

## Wave 0 Requirements

- [ ] `client/src/features/resumes/components/build-resume/WorkflowProgressRail.tsx` exists
- [ ] No test infrastructure changes needed for spacing-only phase

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Step item padding reduced | UI-01 | Visual spacing change | Inspect component — py should be 0.5 |
| Stack spacing reduced | UI-02 | Visual spacing change | Inspect component — spacing should be 0.75 |
| Paper padding reduced | UI-03 | Visual spacing change | Inspect component — p should be 1.5 |
| Fits on 768px screen | UI-04 | Visual viewport test | Open app at 768px viewport — no scroll |

*If none: "All phase behaviors have automated verification."*

---

## Validation Sign-Off

- [ ] All tasks have manual verification criteria
- [ ] Wave 0 dependency: WorkflowProgressRail.tsx exists
- [ ] Visual verification checklist provided
- [ ] No test infrastructure changes required
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
