# Phase 37: Resume Integration & Tailoring - Research

**Researched:** 2026-03-04
**Domain:** Frontend UI/UX, State Management, Resume Rendering
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **Integration**: Add a collapsible `TailoringPanel` (or `AnalysisSidebar`) within the `BuildResumeWorkflow`.
- **Visibility**: This panel is active whenever a `jobId` is associated with the current resume draft.
- **Content**: It mirrors the "Actionable Insights" from Phase 36 but with interactive "Add to Resume" and "Undo" states.
- **Entry Point**: In the standalone `JobAnalysisView`, clicking "Add to Resume" on a suggestion must:
  1. Identify the linked resume for the job.
  2. If none exists, create a new draft linked to the job.
  3. Redirect the user to `/resumes/build?jobId={id}&autoAdd={suggestionId}`.
- **Conflict Handling**: If multiple resumes exist for a job, show a "Select Resume" modal before redirecting.
- **Skills & Projects Selection**: Update the Resume model and builder to support individual item selection for Skills and Projects.
- **Auto-Toggle Visibility**: Adding a suggested item automatically sets its parent section to `visible: true`.
- **Drafting Workflow**: "Create Bullet" suggestions open the existing `BulletForm` with the missing keyword pre-filled.
- **State States**: Suggestion items in the list reflect draft state (`IDLE`, `ADDED`).
- **Client-Side Score**: Re-implement deterministic matching on the client for instant updates.
- **Persistence**: Suggestions update local Redux/Hook state; persist on "Save Resume."

### Claude's Discretion
- Optional/Refactor: Create `client/src/features/resumes/components/build-resume/steps/SelectSkillsStep.tsx` to allow manual selection of skills.
- Use a permanent/persistent `Drawer` for desktop, bottom sheet for mobile.

### Deferred Ideas (OUT OF SCOPE)
- Multi-Resume Comparison.
- AI Content Generation.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| SUGGEST-05 | User can one-click add suggested bullets/skills to their active resume build. | Redux `useResumeBuilderDraft`, `TailoringPanel`, granular selection in `ResumeRenderModel` |
</phase_requirements>

## Summary
The integration requires updating `BuildResumeWorkflow` to include a `TailoringPanel` sidebar that triggers real-time score updates and updates the draft state. The `useResumeBuilderDraft` needs to support `selectedSkillIds` and `selectedProjectIds`. Additionally, `JobAnalysisView` needs auto-redirection logic to start or resume drafting with suggestions pre-populated via URL params. Client-side scoring will replicate `ParserService` deterministic matching.

**Primary recommendation:** Expand `ResumeBuilderSelections` to track `skillIds` and `projectIds`, wire the UI drawer in `BuildResumeWorkflow`, and port `parser.service.ts` logic to the client for real-time `MatchGauge` updates.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React / MUI | Current | UI Components | Existing stack; Drawer/Modal usage |
| Redux Toolkit | Current | API and State | Used for resume and job state |

## Architecture Patterns

### Recommended Project Structure
```text
client/src/features/resumes/components/build-resume/
├── BuildResumeWorkflow.tsx     # Updated to host TailoringPanel
├── TailoringPanel.tsx          # NEW: Sidebar/Drawer for job analysis
├── TailoringPanel.module.css   # Optional styling
└── steps/
    ├── SelectContentStep.tsx   # Updated to include granular project/skill selection
    └── SelectSkillsStep.tsx    # NEW (Optional): Dedicated step for manual selection
```

### Pattern 1: Granular Draft Selections
**What:** Extending `useResumeBuilderDraft` state to track more entity IDs.
**When to use:** Tracking selected Skills and Projects similar to Bullets.
**Example:**
```typescript
export interface ResumeBuilderSelections {
  bulletIds: string[];
  workHistoryBulletIds: string[];
  skillIds: string[];    // NEW
  projectIds: string[];  // NEW
}
// Associated actions in `ResumeBuilderAction`
```

### Anti-Patterns to Avoid
- **Server-Side Scoring on Draft:** Do not call the server for match scoring on every click. Implement a lightweight client-side deterministic matcher using the cached job keywords.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Real-time Keyword Search | Custom NLP/regex | Exact string matching / port server logic | Requirement enforces non-LLM, deterministic matching. |

## Common Pitfalls

### Pitfall 1: URL Param Race Conditions
**What goes wrong:** Redirecting to `/resumes/build?jobId={id}&autoAdd={suggestionId}` fails to add the suggestion because the resume draft hasn't loaded.
**How to avoid:** Use a `useEffect` that depends on the initialized `draft` and `searchParams` to process the `autoAdd` command exactly once, then clear the URL param.

### Pitfall 2: Resume PDF Missing Selected Items
**What goes wrong:** The PDF continues to render ALL skills/projects instead of only selected ones.
**How to avoid:** Update `buildResumeRenderModel` and `ResumePDF.tsx` to filter `skills` and `projects` passed to it based on the new selection IDs, just like it handles `workHistory` bullets.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| All skills/projects visible | Granular Selection | Phase 37 | Users can tailor non-bullet sections |

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest / React Testing Library |
| Config file | vitest.config.ts |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| SUGGEST-05 | Click "Add" triggers selection update | unit | `npm run test -- client/src/features/resumes/hooks/useResumeBuilderDraft.test.ts` | ❌ Wave 0 |

### Wave 0 Gaps
- [ ] `client/src/features/resumes/hooks/useResumeBuilderDraft.test.ts` — covers selection states
- [ ] `client/src/features/resumes/utils/clientMatcher.test.ts` — covers real-time client scoring
