# Phase 37 Context: Resume Integration & Tailoring

## Goal
Enable users to seamlessly apply suggestions from the Job Analysis to their resumes with one-click integration, real-time feedback, and granular content selection.

## Decisions

### 1. The Tailoring Sidebar
- **Integration**: Add a collapsible `TailoringPanel` (or `AnalysisSidebar`) within the `BuildResumeWorkflow`.
- **Visibility**: This panel is active whenever a `jobId` is associated with the current resume draft.
- **Content**: It mirrors the "Actionable Insights" from Phase 36 but with interactive "Add to Resume" and "Undo" states.

### 2. Smart Redirection & Creation
- **Entry Point**: In the standalone `JobAnalysisView`, clicking "Add to Resume" on a suggestion must:
  1. Identify the linked resume for the job.
  2. If none exists, create a new draft linked to the job.
  3. Redirect the user to `/resumes/build?jobId={id}&autoAdd={suggestionId}`.
- **Conflict Handling**: If multiple resumes exist for a job, show a "Select Resume" modal before redirecting.

### 3. Granular Selection (The "Tailoring" Upgrade)
- **Skills & Projects Selection**: Update the Resume model and builder to support individual item selection for Skills and Projects (similar to how Bullets work).
- **Auto-Toggle Visibility**: Adding a suggested item automatically sets its parent section (e.g., "Skills", "Projects") to `visible: true` in the resume draft.
- **Drafting Workflow**: "Create Bullet" suggestions open the existing `BulletForm` with the missing keyword pre-filled in the tags field.

### 4. Interactive Feedback
- **State States**: Suggestion items in the list should reflect their presence in the current draft:
  - `IDLE`: "Add to Resume" button.
  - `ADDED`: "✓ Added" text with an "Undo" (Remove) option.
- **Client-Side Score**: Re-implement the deterministic matching logic on the client to provide **instant match score updates** as the user selects/deselects suggested content.
- **Persistence**: Follow the existing "Draft" pattern. Suggestions update the local Redux/Hook state; database persistence only occurs on "Save Resume."

## Code Context

### Relevant Files
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`: Main container to host the new `TailoringPanel`.
- `client/src/features/resumes/hooks/useResumeBuilderDraft.ts`: Update to handle `selectedSkillIds` and `selectedProjectIds`.
- `client/src/features/jobs/components/JobAnalysisView.tsx`: Update `SuggestionItem` to handle the redirection/auto-add logic.
- `client/src/features/resumes/utils/resumeRenderModel.ts`: Update to filter Skills/Projects based on the new selection fields.
- `client/src/features/resumes/components/ResumePDF.tsx`: Update to respect granular selection for all sections.

### New Components to Create
- `client/src/features/resumes/components/build-resume/TailoringPanel.tsx`: The sidebar/drawer showing insights and real-time score.
- `client/src/features/resumes/components/build-resume/steps/SelectSkillsStep.tsx`: (Optional/Refactor) To allow manual selection of skills if not using the suggestion panel.

### Established Patterns
- **MUI Drawers**: Use a permanent or persistent `Drawer` for the tailoring panel on desktop, and a bottom sheet/modal on mobile.
- **Redux Actions**: Use `resumesSlice` or a dedicated tailoring slice to track "staged" suggestions.

## Deferred Ideas
- **Multi-Resume Comparison**: Comparing two tailored resumes for the same job (Out of Scope).
- **AI Content Generation**: Still strictly user-authored content only.
