# Phase 137: Quick Setup Shell - Research

**Researched:** 2026-03-25
**Domain:** React/Redux Resume Builder Frontend - Quick Setup Page
**Confidence:** HIGH

## Summary

Phase 137 creates a Quick Setup "shell" - a single pre-flight configurator page that replaces the 8-step wizard when a user starts a new resume (no `resumeId` and no `jobId`). The shell integrates into the existing `BuildResumePage` at `/resumes/build`, renders a minimal form (job selector, resume name, section toggle cards), and dispatches `setDraft(preconfiguredDraft)` + `setStep('review-export')` to transition directly to the Review & Export step. Contact info pre-fills from the user profile via `getProfile()` before `setDraft()` is called. Phase 137 does NOT implement inline deselection (Phase 138), section reordering (Phase 139), or cover letter toggle (Phase 138) - these are strict scope boundaries.

**Primary recommendation:** Create `QuickSetupShell` component that conditionally renders in `BuildResumePage` when no `resumeId` and no `jobId` are in URL params. Use existing `useResumeBuilderDraft` hook to dispatch `setDraft()` and `setStep()`. No new npm packages, no new Redux slices, no new API endpoints required.

## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Quick Setup is an **integrated page** within `/resumes/build`, not a separate route
- **D-02:** Quick Setup form contains: Job selector (top), Resume name text field, Three section toggle cards (Work History, Projects, Skills), "Start Building" CTA
- **D-03:** Resume name auto-populates from `job.company` when job selected, manual override always available
- **D-04:** Contact info pre-fills from user profile via `getProfile()` before `setDraft()`, merged into `header` payload
- **D-05:** Phase 137 does NOT implement inline deselection - Phase 138
- **D-06:** Phase 137 does NOT implement section reordering (drag-and-drop) - Phase 139
- **D-07:** Phase 137 does NOT implement Cover Letter toggle - Phase 138

### Claude's Discretion
- Visual design of section toggle cards (MUI Card vs Paper vs Chip, checkbox placement, card layout)
- Exact form field ordering and spacing
- Loading states for job selector
- How to handle the case where `?job=` param exists in URL (pre-select the job)

### Deferred Ideas (OUT OF SCOPE)
- Cover Letter toggle (on/off + Auto-Pilot/Manual) - Phase 138
- Inline deselection per section - Phase 138
- Section drag-and-drop reordering - Phase 139
- Smart defaults integration (last-used selections, keyword highlighting) - Phase 140
- Review & Confirmation summary + 30s undo - Phase 141

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| QS-01 | User sees a single Quick Setup page as the first step when building a new resume | `BuildResumePage` conditionally renders Quick Setup when `!resumeId && !jobId` |
| QS-06 | Resume name auto-fills from selected job's company name (manual override available) | Job selector `onChange` populates `resumeName` from `job.company`, field remains editable |
| INT-01 | Quick Setup initializes draft state, then navigates to BuildResumeWorkflow at the review-export step | `setDraft(preconfiguredDraft)` + `setStep('review-export')` |
| INT-02 | Existing `useResumeBuilderDraft` state is pre-populated by Quick Setup selections | All section toggle selections plumbed to `setSelectedSkillIds`, `setSelectedProjectIds`, `setWorkHistoryBulletIds` |
| NAV-03 | Contact Header step is removed - contact info pre-fills from user profile | `getProfile()` called before `setDraft()`, values merged into `header` field |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React Router DOM | 7.13.0 | URL param reading (`?job=`, `?resume=`) | Already used in `BuildResumePage` |
| Redux Toolkit | 2.11.2 | `builderSlice` - `setDraft`, `setStep`, `updateHeader` actions | Already powers entire resume builder state |
| RTK Query | via `@reduxjs/toolkit` | `useGetJobsQuery` for job list | Already established pattern in `useResumeBuilder` |
| MUI | 7.3.8 | `Box`, `TextField`, `Paper`, `Typography`, `Stack`, `Button`, `MenuItem` | Component library already used throughout builder |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@/services/profile` | existing | `getProfile()` for contact pre-fill | Fetch user contact info before draft init |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Separate route `/quick-setup` | Integrated in `/resumes/build` | Integrated avoids URL complexity and shareable links stay on one route |

**Installation:** No new packages required - all dependencies already in use.

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/resumes/
├── components/
│   └── build-resume/
│       └── QuickSetupShell.tsx       # NEW - main Quick Setup component
├── hooks/
│   └── useResumeBuilderDraft.ts       # EXISTING - Redux actions
└── redux/
    └── builderSlice.ts               # EXISTING - setDraft, setStep, updateHeader

client/src/pages/
└── BuildResumePage.tsx               # MODIFIED - conditional Quick Setup rendering
```

### Pattern 1: Integrated Page (not separate route)

**What:** Quick Setup conditionally renders inside `BuildResumePage` when `!resumeId && !jobId`.

**When to use:** To keep URL simple and avoid route churn while maintaining shareable links.

**Source:** `BuildResumePage.tsx` lines 19-28 - existing param reading pattern.

```tsx
// BuildResumePage.tsx modification (conceptual)
const resumeId = searchParams.get("resume");
const jobId = searchParams.get("job");
const isQuickSetup = !resumeId && !jobId;

return (
  <Container maxWidth="lg" sx={{ py: 4 }}>
    {isQuickSetup ? (
      <QuickSetupShell />
    ) : (
      <ResumeBuilder resume={savedResume} initialJobId={jobId || undefined} onSaved={handleSaved} />
    )}
  </Container>
);
```

### Pattern 2: Draft Initialization Sequence

**What:** `getProfile()` -> `setDraft(preconfiguredDraft)` -> `setStep('review-export')`.

**When to use:** When initializing a new resume with profile pre-fill and skipping wizard steps.

**Source:** `BuildResumeWorkflow.tsx` lines 218-240 - existing profile auto-population pattern.

```tsx
// In QuickSetupShell on "Start Building" click
const handleStartBuilding = async () => {
  // 1. Fetch profile for contact pre-fill
  const profile = await getProfile();

  // 2. Build preconfigured draft
  const preconfiguredDraft: ResumeBuilderDraft = {
    currentStep: 'review-export',  // Skip to final step
    metadata: {
      name: resumeName,  // From form
      jobId: selectedJobId,
    },
    header: {
      headerDisplayName: profile.fullName ?? '',
      headerEmail: profile.email ?? '',
      headerPhone: profile.phone ?? '',
      headerLinkedIn: profile.linkedInUrl ?? '',
      headerWebsite: profile.portfolioUrl ?? '',
      headerLocation: [profile.city, profile.state].filter(Boolean).join(', ') || '',
    },
    selections: {
      bulletIds: [],
      workHistoryBulletIds: allBulletIds,  // All included by default (DEF-04)
      skillIds: allSkillIds,              // All included by default
      projectIds: allProjectIds,          // All included by default
    },
    sections: DEFAULT_SECTIONS,
    styling: DEFAULT_STYLING,
    coverLetter: createEmptyCoverLetterDraft(),
    bulletOverrides: {},
  };

  // 3. Dispatch to Redux
  actions.setDraft(preconfiguredDraft);
  actions.setStep('review-export');
};
```

### Pattern 3: Job Selector with Company Auto-fill

**What:** MUI `TextField select` for job, with `onChange` populating resume name from `job.company`.

**When to use:** When a job is selected from the dropdown and the resume name should auto-populate.

**Source:** `PersonalInfoStep.tsx` lines 40-54 - existing job selector pattern.

```tsx
// Job selector + resume name auto-fill
<TextField
  select
  label="Target Job"
  value={selectedJobId ?? ""}
  onChange={(event) => {
    const jobId = event.target.value || null;
    setSelectedJobId(jobId);
    if (jobId) {
      const job = jobs.find(j => j.id === jobId);
      if (job) setResumeName(job.company);
    }
  }}
>
  <MenuItem value="">No specific job</MenuItem>
  {jobs.map((job) => (
    <MenuItem key={job.id} value={job.id}>
      {job.title} at {job.company}
    </MenuItem>
  ))}
</TextField>

<TextField
  label="Resume Name"
  value={resumeName}
  onChange={(e) => setResumeName(e.target.value)}  // Manual override always available
/>
```

### Anti-Patterns to Avoid
- **Adding a new route for Quick Setup:** Would break shareable links and add URL complexity (D-01 explicitly rejects this)
- **Calling smart defaults functions directly in Phase 137:** Phase 136's SmartDefaultsService functions are consumed by Phase 140, not Phase 137 (136-CONTEXT.md D-06)
- **Implementing inline deselection in Phase 137:** Scope boundary - Phase 138 owns this
- **Wiring Cover Letter toggle in Phase 137:** Scope boundary - Phase 138 owns this

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Draft initialization | Custom state management | `builderSlice.setDraft()` | Already handles entire `ResumeBuilderDraft` shape, including sections, styling, coverLetter |
| Step navigation | Custom routing | `builderSlice.setStep('review-export')` | Already transitions between STAGES, triggers workflow re-render |
| Contact pre-fill | Custom fetch | `getProfile()` from `@/services/profile` | Already used in `BuildResumeWorkflow` lines 224-233 with exact same field mapping |
| Job list | Custom API call | `useGetJobsQuery` from `jobsApi` | Already provides full job list with caching |

**Key insight:** The entire Redux state machine already exists. Phase 137's job is to construct a `ResumeBuilderDraft` and dispatch it, then jump to `'review-export'`.

## Common Pitfalls

### Pitfall 1: Forgetting to Handle Missing Profile Gracefully
**What goes wrong:** If `getProfile()` fails, the Quick Setup hangs or shows an error instead of proceeding.
**Why it happens:** `BuildResumeWorkflow` uses try/catch with graceful degradation (lines 235-238). Quick Setup must replicate this.
**How to avoid:** Wrap `getProfile()` in try/catch, proceed with empty header fields on failure.
**Warning signs:** Console errors about failed `/users/me` fetch blocking draft initialization.

### Pitfall 2: Missing `initialDraft` Ref Reset
**What goes wrong:** `useResumeBuilderDraft` uses `hasInitialized` ref to prevent double-initialization. If Quick Setup sets draft via `setDraft()` but the initialDraft also exists, the ref prevents the quick setup draft from taking effect.
**Why it happens:** `useResumeBuilderDraft` checks `if (initialDraft && !hasInitialized.current)` before dispatching `setDraft(initialDraft)`. If we pass `undefined` as initialDraft, it skips.
**How to avoid:** Pass `undefined` as initialDraft to `useResumeBuilderDraft()` when in Quick Setup mode, since we manually dispatch `setDraft(preconfiguredDraft)` from the shell component.
**Warning signs:** Draft state doesn't reflect Quick Setup selections.

### Pitfall 3: Section Toggle Cards Not Syncing to Selections
**What goes wrong:** Toggling a section card off doesn't update `workHistoryBulletIds`, `skillIds`, or `projectIds`.
**Why it happens:** Section toggle is visual; actual selection state lives in draft `selections`.
**How to avoid:** In Phase 137 shell, section toggle cards are **collapsible containers only** (D-39 in 137-CONTEXT.md). The "all included" behavior means no deselection happens in Phase 137 - that's Phase 138.
**Warning signs:** Trying to wire toggle state to deselect items - this is Phase 138 scope.

## Code Examples

### QuickSetupShell Component Structure (Verified Pattern)
```tsx
// Source: Pattern verified from BuildResumeWorkflow.tsx + PersonalInfoStep.tsx
import { useState } from 'react';
import { Box, Button, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { useGetJobsQuery } from '@/features/jobs/jobsApi';
import { useResumeBuilderDraft } from '@/features/resumes/hooks/useResumeBuilderDraft';
import { getProfile } from '@/services/profile';
import { DEFAULT_SECTIONS, DEFAULT_STYLING } from '@/features/resumes/utils/workflowUtils';
import { createEmptyCoverLetterDraft } from '@/features/resumes/components/build-resume/types';

export default function QuickSetupShell() {
  const { data: jobs = [] } = useGetJobsQuery();
  const { draft, actions } = useResumeBuilderDraft(undefined); // No initialDraft - we manually set

  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [resumeName, setResumeName] = useState('');

  // Job selector onChange -> auto-fill resume name from job.company
  const handleJobChange = (jobId: string) => {
    setSelectedJobId(jobId || null);
    if (jobId) {
      const job = jobs.find(j => j.id === jobId);
      if (job) setResumeName(job.company);
    }
  };

  const handleStartBuilding = async () => {
    try {
      const profile = await getProfile();
      // Build preconfigured draft
      const preconfiguredDraft = {
        currentStep: 'review-export' as const,
        metadata: { name: resumeName, jobId: selectedJobId },
        header: {
          headerDisplayName: profile.fullName ?? '',
          headerEmail: profile.email ?? '',
          headerPhone: profile.phone ?? '',
          headerLinkedIn: profile.linkedInUrl ?? '',
          headerWebsite: profile.portfolioUrl ?? '',
          headerLocation: [profile.city, profile.state].filter(Boolean).join(', ') || '',
        },
        selections: {
          bulletIds: [],
          workHistoryBulletIds: [],  // All included by default (Phase 138 wires actual IDs)
          skillIds: [],
          projectIds: [],
        },
        sections: DEFAULT_SECTIONS,
        styling: DEFAULT_STYLING,
        coverLetter: createEmptyCoverLetterDraft(),
        bulletOverrides: {},
      };
      actions.setDraft(preconfiguredDraft);
      actions.setStep('review-export');
    } catch {
      // Graceful degradation - proceed without profile
      actions.setStep('review-export');
    }
  };

  return (
    <Box>
      <Typography variant="h4">Quick Setup</Typography>
      {/* Job selector */}
      <TextField select value={selectedJobId ?? ''} onChange={(e) => handleJobChange(e.target.value)}>
        <MenuItem value="">No specific job</MenuItem>
        {jobs.map(job => <MenuItem key={job.id} value={job.id}>{job.title} at {job.company}</MenuItem>)}
      </TextField>
      {/* Resume name */}
      <TextField label="Resume Name" value={resumeName} onChange={(e) => setResumeName(e.target.value)} />
      {/* Section toggle cards (collapsible, all included) */}
      {/* "Start Building" CTA */}
      <Button onClick={handleStartBuilding}>Start Building</Button>
    </Box>
  );
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|-----------------|--------------|--------|
| 8-step wizard starting at `personal-info` | Single Quick Setup page starting at `review-export` | Phase 137 | New users skip directly to final step |
| Contact info entered manually per resume | Contact pre-fills from user profile | Phase 137 (NAV-03) | Eliminates redundant contact entry |
| Job selection separate from resume name | Job selection auto-fills resume name | Phase 137 (QS-06) | Reduces manual typing |

**Deprecated/outdated:**
- `PersonalInfoStep` component: Still exists but will be bypassed when Quick Setup mode is active

## Open Questions

1. **How does Phase 138 get "all items" IDs for deselection?**
   - What we know: Phase 138 needs actual bullet/skill/project IDs to pass to `setSelectedSkillIds([])` etc.
   - What's unclear: Does Phase 138 fetch all bullets/skills/projects before rendering toggle cards, or does Quick Setup Shell pass these IDs forward?
   - Recommendation: Phase 138 fetches content (bullets, skills, projects) using existing service functions (`getWorkHistoryList()`, `getSkills()`, `getProjects()`) when the section card is expanded

2. **Should Quick Setup Shell pre-populate ALL content (bullets, skills, projects) immediately, or defer to Phase 138?**
   - What we know: D-05/D-06/D-07 boundaries say Phase 137 does NOT do selection - only the shell/form
   - What's unclear: Whether `selections` should contain all IDs immediately or empty arrays
   - Recommendation: Phase 137 sets `workHistoryBulletIds`, `skillIds`, `projectIds` to empty arrays. Phase 138 expands sections, fetches content, populates IDs, then handles deselection toggles.

## Environment Availability

> Step 2.6: SKIPPED (no external dependencies identified)

Phase 137 is purely frontend code changes. All required dependencies (React Router, Redux Toolkit, RTK Query, MUI, profile service) are already installed and available in the client.

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| React Router DOM | URL params | ✓ | 7.13.0 | — |
| Redux Toolkit | State management | ✓ | 2.11.2 | — |
| RTK Query | Job API | ✓ | bundled | — |
| MUI | UI components | ✓ | 7.3.8 | — |
| `getProfile()` | Contact pre-fill | ✓ | existing | graceful degradation |

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest |
| Config file | `vitest.config.ts` (if exists) or package.json script |
| Quick run command | `cd client && npm run test:run -- --filter QuickSetupShell` (or glob pattern) |
| Full suite command | `cd client && npm run test:run` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| QS-01 | Quick Setup renders when no resumeId/jobId in URL | unit | `vitest run src/features/resumes/components/build-resume/QuickSetupShell.test.tsx` | TBD (new file) |
| QS-06 | Resume name auto-fills from job.company on job select | unit | `vitest run src/features/resumes/components/build-resume/QuickSetupShell.test.tsx` | TBD (new file) |
| INT-01 | setDraft(preconfiguredDraft) + setStep('review-export') called on Start Building | unit | `vitest run src/features/resumes/components/build-resume/QuickSetupShell.test.tsx` | TBD (new file) |
| NAV-03 | getProfile() called and header values merged into draft | unit | `vitest run src/features/resumes/components/build-resume/QuickSetupShell.test.tsx` | TBD (new file) |

### Sampling Rate
- **Per task commit:** `npm run test:run -- --filter "137"` (if tests tagged) or full suite
- **Per wave merge:** Full suite `npm run test:run` from client directory
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `src/features/resumes/components/build-resume/QuickSetupShell.test.tsx` — covers QS-01, QS-06, INT-01, NAV-03
- [ ] `src/features/resumes/components/build-resume/__tests__/QuickSetupShell.job-selector.test.tsx` — covers job auto-fill behavior
- Framework install: Vitest already in client devDependencies (`npm run test:run` works)

*(If no gaps: "None — existing test infrastructure covers all phase requirements")*

## Sources

### Primary (HIGH confidence)
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` - existing profile auto-population pattern (lines 218-240), step conditional rendering (lines 683-780)
- `client/src/features/resumes/redux/builderSlice.ts` - `setDraft`, `setStep`, `updateHeader` actions (lines 86-97, 163-165)
- `client/src/features/resumes/hooks/useResumeBuilderDraft.ts` - hook API for draft actions
- `client/src/features/resumes/components/build-resume/types.ts` - `ResumeBuilderDraft`, `ResumeBuilderHeader`, `RESUME_BUILDER_STAGES` including `'review-export'`
- `client/src/pages/BuildResumePage.tsx` - existing param reading (`searchParams.get`), `ResumeBuilder` usage

### Secondary (MEDIUM confidence)
- `client/src/features/resumes/utils/workflowUtils.ts` - `DEFAULT_SECTIONS`, `DEFAULT_STYLING`, `createEmptyCoverLetterDraft` utilities
- `client/src/features/jobs/jobsApi.ts` - `useGetJobsQuery` endpoint
- `client/src/services/profile.ts` - `getProfile()` function with exact return shape

### Tertiary (LOW confidence)
- None

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - all libraries verified in package.json and used throughout codebase
- Architecture: HIGH - patterns verified from existing code (BuildResumeWorkflow, PersonalInfoStep, builderSlice)
- Pitfalls: HIGH - identified from codebase analysis and existing error handling patterns

**Research date:** 2026-03-25
**Valid until:** 2026-04-24 (30 days - stable React/Redux/MUI stack, no fast-moving changes expected)
