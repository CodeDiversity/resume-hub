# Architecture Patterns: Streamlined Builder Flow

**Domain:** Resume Builder multi-step form consolidation
**Researched:** 2026-03-25
**Overall confidence:** MEDIUM-HIGH

## Executive Summary

The existing BuildResumeWorkflow is an 8-step sequential form (personal-info -> contact-header -> experience -> projects -> skills -> education/organize -> cover-letter -> review-export). The new "Quick Setup" feature consolidates steps 1-6 into a single smart-defaults page with inline editing and auto-organization. This is a significant but manageable architectural change that primarily involves new component creation with hooks into existing state management.

**Key architectural decision:** Quick Setup should be a **pre-flight configuration page** that initializes draft state, NOT a replacement for BuildResumeWorkflow. Users complete Quick Setup, then transition to the existing workflow at a later step (review-export). This preserves the proven step-by-step UX for fine-tuning while eliminating friction for users who want smart defaults.

## Current Architecture

### Data Flow Overview

```
BuildResumePage
  └── ResumeBuilder (wrapper)
        └── BuildResumeWorkflow
              ├── useResumeBuilderDraft (Redux state wrapper)
              │     └── builderSlice (Redux)
              │           └── ResumeBuilderDraft state
              ├── useResumeBuilder (data loading hook)
              │     ├── workHistory, projects, skills, education, training (local state)
              │     ├── RTK Query hooks (bullets, jobs)
              │     └── saveDraft, handleNext
              └── Steps rendered conditionally based on draft.currentStep
                    ├── PersonalInfoStep
                    ├── ContactHeaderStep
                    ├── ExperienceStep
                    ├── ProjectsStep
                    ├── SkillsStep
                    ├── EducationStep (section organization)
                    ├── CoverLetterStep
                    └── ReviewExportStep
```

### State Structure (ResumeBuilderDraft)

```typescript
interface ResumeBuilderDraft {
  currentStep: ResumeBuilderStageId;  // 'personal-info' | 'contact-header' | 'experience' | ...
  metadata: ResumeBuilderMetadata;     // { name, jobId }
  header: ResumeBuilderHeader;          // { headerDisplayName, headerEmail, ... }
  selections: ResumeBuilderSelections; // { bulletIds, workHistoryBulletIds, skillIds, projectIds }
  sections: ResumeSectionNode[];       // [{ title, bulletIds, visible, order, type }]
  styling: ResumeBuilderStyling;      // { templateId, themeColor, fontFamily }
  coverLetter: ResumeBuilderCoverLetterDraft;
  bulletOverrides: BulletOverrideMap;
}
```

### Existing Integration Points

| Component | Integration Method |
|-----------|-------------------|
| `BuildResumeWorkflow` | Props: `resume?`, `initialJobId?`, `onSaved?` |
| `useResumeBuilderDraft` | Returns `{ draft, actions }` for Redux state |
| `TailoringPanel` | Props: `job`, `draft`, `actions`, `profile`, callbacks |
| `AiRewriteDialog` | Props: `bulletId`, `originalText`, `jobId`, callbacks |
| Step components | Props-based, call `actions.setWorkHistoryBulletIds()` etc. |

### Existing Section Merge Pattern

The workflow uses `mergeWorkHistoryBulletsIntoSections`, `mergeSkillsIntoSections`, `mergeProjectsIntoSections` to sync selections to sections. This is the established pattern for keeping selections and sections in sync.

---

## Quick Setup Architecture

### Recommended Approach: Pre-flight Configuration

Quick Setup acts as a **configuration wizard** that:
1. Loads all profile content
2. Applies smart defaults based on selected job
3. Sets initial draft state (selections, header, metadata)
4. Transitions to BuildResumeWorkflow at a later step

This differs from making Quick Setup replace the workflow -- it prepends a configuration phase.

### Component Boundaries

| Component | Responsibility | Location |
|-----------|---------------|----------|
| `QuickSetupPage` | New page component, orchestrates loading and navigation | `pages/QuickSetupPage.tsx` |
| `QuickSetupForm` | Main form with inline editing sections | `features/resumes/components/quick-setup/QuickSetupForm.tsx` |
| `SmartDefaultsEngine` | Analyzes job keywords and selects matching content | `features/resumes/utils/smartDefaults.ts` (new) |
| `InlineDeselectChip` | Chip with inline remove functionality | `features/resumes/components/quick-setup/InlineDeselectChip.tsx` |
| `AutoOrganizeButton` | Triggers auto-section-organization | `features/resumes/components/quick-setup/AutoOrganizeButton.tsx` |

### New Hooks Required

| Hook | Purpose |
|------|---------|
| `useSmartDefaults` | Applies job-keyword matching to auto-select bullets/skills/projects |
| `useQuickSetupDraft` | Initializes and manages draft state for Quick Setup (pre-BuildResumeWorkflow) |
| `useAutoOrganize` | Determines optimal section order based on content selected |

### Data Flow: Quick Setup to BuildResumeWorkflow

```
QuickSetupPage
  ├── useProfileData (loads bullets, skills, projects, workHistory)
  ├── useSmartDefaults (if jobId selected)
  └── QuickSetupForm
        ├── ContactHeaderSection (inline editing)
        ├── ContentSelectionSection (bullets, skills, projects with inline deselection)
        ├── AutoOrganizeButton
        └── [Continue] → dispatches to Redux, sets currentStep to 'review-export'
```

**Transition mechanism:** QuickSetupPage dispatches `setDraft(preconfiguredDraft)` and `setStep('review-export')` via actions, then navigates to `/resumes/build`.

---

## State Management Transition

### Option A: Pre-populate Before Navigation (Recommended)

Quick Setup pre-populates Redux state, then navigates to existing BuildResumePage:

```typescript
// QuickSetupPage.tsx
const { actions } = useResumeBuilderDraft();
const navigate = useNavigate();

const handleContinue = (preconfiguredDraft: ResumeBuilderDraft) => {
  dispatch(setDraft(preconfiguredDraft));
  dispatch(setStep('review-export'));
  navigate('/resumes/build');
};
```

**Pros:** Existing workflow unchanged, simple integration
**Cons:** Need to ensure draft is initialized before BuildResumeWorkflow mounts

### Option B: Quick Setup as Wrapper Component

Quick Setup renders inside BuildResumeWorkflow with a flag:

```typescript
// BuildResumeWorkflow.tsx
{quickSetupMode ? (
  <QuickSetupForm onComplete={() => setQuickSetupMode(false)} />
) : (
  // existing step rendering
)}
```

**Pros:** State stays in one place
**Cons:** More coupling, complicates existing component

### Option C: Separate State Branch

Create a `quickSetupSlice` that merges into `builderSlice` on completion:

```typescript
// On "Continue" from Quick Setup
dispatch(mergeQuickSetupToBuilder(quickSetupDraft));
dispatch(setStep('review-export'));
```

**Pros:** Clean separation during setup phase
**Cons:** Additional slice complexity

**Recommendation:** Option A is cleanest -- Quick Setup is a pre-flight configurator that initializes state and defers to the existing workflow.

---

## Integration Points Summary

### Modified Files

| File | Change |
|------|--------|
| `routes.tsx` | Add `/resumes/quick-setup` route |
| `builderSlice.ts` | No changes needed (setStep action already exists) |
| `useResumeBuilderDraft` | No changes needed (already returns actions) |

### New Files

| File | Purpose |
|------|---------|
| `pages/QuickSetupPage.tsx` | Route entry point |
| `features/resumes/components/quick-setup/QuickSetupForm.tsx` | Main consolidated form |
| `features/resumes/components/quick-setup/ContentSelectionCard.tsx` | Collapsible section with inline deselection |
| `features/resumes/components/quick-setup/InlineDeselectChip.tsx` | MUI Chip with remove handler |
| `features/resumes/components/quick-setup/AutoOrganizeSection.tsx` | Auto-organize controls |
| `features/resumes/utils/smartDefaults.ts` | Job keyword matching logic |
| `features/resumes/hooks/useSmartDefaults.ts` | Hook for applying smart defaults |
| `features/resumes/hooks/useAutoOrganize.ts` | Hook for section ordering |

### Extended Types

```typescript
// In types.ts - may need to extend
interface SmartDefaultsOptions {
  jobId: string;
  bullets: Bullet[];
  skills: Skill[];
  projects: Project[];
  workHistory: WorkHistoryWithBullets[];
  maxBulletsPerSection?: number;
  minRelevanceScore?: number;
}

interface AutoOrganizeOptions {
  selections: ResumeBuilderSelections;
  contentByType: {
    bullets: Bullet[];
    skills: Skill[];
    projects: Project[];
  };
}
```

---

## Suggested Build Order

### Phase 1: Foundation
1. Create `smartDefaults.ts` utility (pure functions, no React)
2. Create `useSmartDefaults` hook
3. Test smart defaults logic in isolation

### Phase 2: Quick Setup Shell
4. Create `QuickSetupPage.tsx` route
5. Create `QuickSetupForm.tsx` with basic layout (no smart defaults yet)
6. Wire up `useResumeBuilderDraft` actions
7. Add route to `routes.tsx`

### Phase 3: Inline Deselection
8. Create `InlineDeselectChip.tsx`
9. Create `ContentSelectionCard.tsx` with collapsible sections
10. Integrate with QuickSetupForm

### Phase 4: Auto-Organize
11. Create `useAutoOrganize` hook
12. Create `AutoOrganizeSection.tsx`
13. Wire to `actions.reorderSections` via `setSections`

### Phase 5: Smart Defaults Integration
14. Connect `useSmartDefaults` to job selection in QuickSetupForm
15. Auto-populate on job change

### Phase 6: Navigation Integration
16. Implement transition to BuildResumeWorkflow
17. Test full flow: Quick Setup -> Review Export

### Phase 7: Testing & Polish
18. Add tests for smart defaults
19. Add tests for QuickSetupForm interactions
20. End-to-end testing

---

## Key Architectural Patterns

### Pattern: Collapsible Section with Inline Actions

```typescript
// ContentSelectionCard.tsx
interface ContentSelectionCardProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  selectedCount: number;
  onToggle: () => void;
  expanded: boolean;
}

// Inline deselection uses existing actions
const handleDeselect = (bulletId: string) => {
  actions.setWorkHistoryBulletIds(
    draft.selections.workHistoryBulletIds.filter(id => id !== bulletId)
  );
};
```

### Pattern: Smart Defaults via Keyword Matching

Leverages existing `analyzeJobMatch` from `clientMatcher.ts`:

```typescript
// smartDefaults.ts
export function computeSmartDefaults(
  job: Job,
  profile: UserProfileData
): { skillIds: string[]; bulletIds: string[] } {
  const analysis = analyzeJobMatch(
    job,
    profile.bullets,
    profile.skills,
    profile.projects,
    profile.workHistory
  );

  // Select bullets and skills that match priority keywords
  const matchedBullets = profile.bullets.filter(bullet =>
    analysis.matched.some(m => m.provenance[0]?.source === 'Bullet' &&
      bullet.text.toLowerCase().includes(m.canonicalId.toLowerCase()))
  );

  const matchedSkills = profile.skills.filter(skill =>
    analysis.matched.some(m => m.provenance[0]?.source === 'Skill' &&
      skill.name.toLowerCase() === m.canonicalId.toLowerCase())
  );

  return {
    skillIds: matchedSkills.map(s => s.id),
    bulletIds: matchedBullets.map(b => b.id),
  };
}
```

### Pattern: Auto-Organize Section Order

Based on content density:

```typescript
// useAutoOrganize.ts
export function useAutoOrganize(draft: ResumeBuilderDraft) {
  const computeOptimalOrder = useCallback(() => {
    const { selections } = draft;
    const sectionScores = [
      { type: 'work-history', score: selections.workHistoryBulletIds.length * 2 },
      { type: 'skills', score: selections.skillIds.length * 1.5 },
      { type: 'projects', score: selections.projectIds.length },
      { type: 'education', score: 1 },
      { type: 'training', score: 0.5 },
    ];

    return sectionScores
      .filter(s => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(s => s.type);
  }, [draft.selections]);

  return { computeOptimalOrder };
}
```

---

## Anti-Patterns to Avoid

### Anti-Pattern 1: Duplicating Selection Logic
**Bad:** Creating separate `quickSetupSelections` state
**Good:** Use existing `builderSlice` actions; Quick Setup just pre-populates

### Anti-Pattern 2: Replacing BuildResumeWorkflow
**Bad:** Making Quick Setup replace the step-based workflow
**Good:** Quick Setup is a pre-flight; BuildResumeWorkflow remains unchanged for fine-tuning

### Anti-Pattern 3: Blocking Navigation During Auto-Organize
**Bad:** `await autoOrganize()` before allowing continue
**Good:** Auto-organize updates state; user can override before continuing

### Anti-Pattern 4: Hardcoding Section Order
**Bad:** `sections = [{ title: 'Work History', ... }, { title: 'Skills', ... }]`
**Good:** Use `DEFAULT_SECTIONS` from `workflowUtils.ts`; auto-organize modifies order

---

## Scalability Considerations

| Scale | Quick Setup Behavior |
|-------|---------------------|
| 10 bullets, 5 skills | Renders inline, no virtualization needed |
| 100 bullets, 30 skills | Use virtualization (react-window) for lists |
| 1000 bullets | Paginate or "Show more" with smart initial selection |
| Multi-job scenario | Each job selection triggers re-computation of smart defaults |

---

## Sources

- Existing BuildResumeWorkflow: `/client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`
- Existing state (builderSlice): `/client/src/features/resumes/redux/builderSlice.ts`
- Existing types: `/client/src/features/resumes/components/build-resume/types.ts`
- Existing utilities: `/client/src/features/resumes/utils/workflowUtils.ts`
- Keyword matching: `/client/src/features/resumes/utils/clientMatcher.ts`
- Routing: `/client/src/routes.tsx`
