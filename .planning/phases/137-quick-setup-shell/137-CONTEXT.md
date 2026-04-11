# Phase 137: Quick Setup Shell - Context

**Gathered:** 2026-03-25
**Status:** Ready for planning

<domain>
## Phase Boundary

Quick Setup page accessible as first step for new resume, with basic form structure wired to Redux draft. Phase 137 creates the **shell** — route, basic layout, Redux wiring. Phase 138 adds inline deselection toggles.

**Deliverables:**
- Quick Setup page integrated into `/resumes/build` (integrated, not separate route)
- Job selector + Resume name auto-fill
- Section toggle cards (Work History, Projects, Skills)
- Redux draft initialization via `setDraft(preconfiguredDraft)`
- Contact info pre-fills from user profile via `setHeader`
- After confirmation: `setStep('review-export')` + navigate to BuildResumeWorkflow

**Phase 137 scope:** Route, basic form layout, Redux wiring only.
**Phase 138 scope:** Inline deselection (expand/collapse per section, specific item toggles).

</domain>

<decisions>
## Implementation Decisions

### Navigation Flow: Integrated Page
- **D-01:** Quick Setup is an **integrated page** within `/resumes/build`, not a separate route
- Trigger: `BuildResumePage` detects quick-setup context (no `resumeId` and no `jobId`) → renders Quick Setup component instead of the 8-step wizard
- Alternative rejected (standalone route): Would add route churn and URL complexity
- After confirmation: `setDraft(preconfiguredDraft)` → `setStep('review-export')` → component re-renders to review-export step

### Form Layout: Job Selector + Resume Name + Section Toggles
- **D-02:** Quick Setup form contains:
  1. **Job selector** (top) — dropdown pre-populated if `?job=` param exists in URL
  2. **Resume name** text field — auto-fills from `job.company` when job selected (QS-06), manual override always available
  3. **Three section toggle cards** — Work History (all included), Projects (all included), Skills (all included)
  4. **"Start Building" CTA** — primary button, triggers draft initialization
- Each section card is a **collapsible container** (expand/collapse UI added in Phase 138 for inline deselection)

### Resume Name Auto-fill
- **D-03:** When user selects a job, `resumeName` field auto-populates with `job.company`
- User can always manually override the auto-filled value
- If no job selected, field is empty (no default)

### Contact Pre-fill Mechanism
- **D-04:** Contact info pre-fills from user profile via `setDraft()` with `header` field
- Pattern: call `getProfile()` before `setDraft()`, merge profile fields into `header` payload
- `updateHeader` (builderSlice) plumbs values into draft state
- `ContactHeaderStep` already reads `header` from draft — no new integration needed

### Phase 137 Scope Boundaries
- **D-05:** Phase 137 does NOT implement inline deselection — that's Phase 138
- **D-06:** Phase 137 does NOT implement section reordering (drag-and-drop) — that's Phase 139
- **D-07:** Phase 137 does NOT implement Cover Letter toggle — that's Phase 138
- Phase 137 is strictly: route integration + form layout + Redux draft wiring + contact pre-fill

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase 136 (Smart Defaults Engine)
- `.planning/phases/136-smart-defaults-engine/136-CONTEXT.md` — SmartDefaultsService functions: `saveLastUsedSelections`, `getLastUsedSelections`, `matchSkillsByKeywords`, `matchBulletsByKeywords` (Phase 137 does NOT call these — Phase 140 does)
- `.planning/phases/136-smart-defaults-engine/136-CONTEXT.md` §Phase Scope Boundaries — confirms Phase 137 shell is separate from smart defaults UI wiring

### Requirements & State
- `.planning/ROADMAP.md` §Phase 137 — full phase description, success criteria, requirements QS-01, QS-06, INT-01, INT-02, NAV-03
- `.planning/REQUIREMENTS.md` §[QS] Quick Setup + §[NAV] Navigation Flow — QS-01, QS-06, NAV-03 traced to Phase 137
- `.planning/STATE.md` §Accumulated Context — v4.6 decisions: Quick Setup is pre-flight configurator, dispatches setDraft+setStep, no Advanced Mode escape hatch

### Code References
- `client/src/features/resumes/hooks/useResumeBuilderDraft.ts` — `setDraft`, `setStep`, `setSelectedBulletIds`, `setSelectedSkillIds`, `setSelectedProjectIds`, `updateHeader` actions
- `client/src/features/resumes/components/build-resume/types.ts` — `ResumeBuilderDraft`, `ResumeBuilderMetadata`, `ResumeBuilderHeader`, `ResumeBuilderStageId` types
- `client/src/features/resumes/components/build-resume/types.ts` §`RESUME_BUILDER_STAGES` — `'review-export'` stage ID
- `client/src/features/resumes/utils/workflowUtils.ts` — `DEFAULT_SECTIONS` structure, `toInitialDraft` utility
- `client/src/pages/BuildResumePage.tsx` — existing page, receives `jobId` and `resumeId` from search params
- `client/src/features/resumes/components/build-resume/steps/ContactHeaderStep.tsx` — accepts `header` prop and `isProfileLoading` prop (already has profile pre-fill pattern)

### Architecture
- `.planning/codebase/ARCHITECTURE.md` — if exists, for overall system understanding

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `useResumeBuilderDraft` hook — all draft actions available: `setDraft`, `setStep`, `setSelectedBulletIds`, `setSelectedSkillIds`, `setSelectedProjectIds`, `updateHeader`
- `ContactHeaderStep` — already accepts `header` prop and `isProfileLoading`, existing pre-fill pattern
- `getProfile()` from `@/services/profile` — existing profile fetch function
- `BuildResumePage` — existing page that can conditionally render Quick Setup vs wizard

### Established Patterns
- URL param pattern: `?job=` for job context, `?resume=` for existing resume
- Redux builderSlice: `setDraft(initialDraft)` initializes entire draft state
- Step navigation: `setStep('review-export')` transitions to specific stage

### Integration Points
- `BuildResumePage` — entry point, needs conditional rendering for quick setup vs wizard
- `BuildResumeWorkflow` — already receives `initialDraft` and `initialJobId`, handles step rendering
- `builderSlice` — `setDraft`, `setStep`, `updateHeader` actions already exist

</code_context>

<specifics>
## Specific Ideas

- Quick Setup form should feel like a "pre-flight configurator" — clean, minimal, confidence-inspiring
- Section toggle cards should be visually distinct (MUI Card or Paper with checkbox)
- Job selector should be a simple dropdown — existing job list from RTK Query

</specifics>

<deferred>
## Deferred Ideas

- Cover Letter toggle (on/off + Auto-Pilot/Manual) — Phase 138
- Inline deselection per section (expand/collapse, specific bullet/project toggles) — Phase 138
- Section drag-and-drop reordering — Phase 139
- Smart defaults integration (last-used selections, keyword highlighting) — Phase 140
- Review & Confirmation summary + 30s undo — Phase 141

</deferred>

---

*Phase: 137-quick-setup-shell*
*Context gathered: 2026-03-25*
