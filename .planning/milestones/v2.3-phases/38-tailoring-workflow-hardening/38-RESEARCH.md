# Phase 38 Research: Tailoring Workflow Hardening

## Overview
Phase 38 focuses on closing UX and functional gaps identified in the v2.3 Job Analysis & Keyword Matching milestone. The goal is to provide a seamless transition from identifying a content gap to creating and adding that content to a tailored resume.

## Key Areas of Investigation

### 1. Ambiguous Content Gap Actions (TailoringPanel)
- **Current State:** Clicking a "Content Gap" chip in the `TailoringPanel` always calls `onOpenCreateBullet`.
- **Target State:** Clicking a gap should offer a choice: "Add as Skill" or "Add as Bullet".
- **Implementation Strategy:** Use an `ActionMenu` (MUI Menu) or a simple toggle dialog when a chip is clicked.

### 2. Inline Skill Creation (Resume Builder)
- **Current State:** Only `BulletForm` is integrated for inline creation.
- **Target State:** `SkillEditModal` (or a dedicated `SkillForm`) should be integrated into `BuildResumeWorkflow`.
- **Dependency:** Need to ensure the "Skills" section in the draft is updated when a new skill is created and automatically selected.

### 3. Redirection Flow for "Create Content" (JobAnalysisView)
- **Current State:** `JobAnalysisView` only redirects for `ADD_TO_RESUME` actions. `CREATE_CONTENT` is ignored in the redirection logic.
- **Target State:** Redirection should work for both. If `CREATE_CONTENT`, the destination (`BuildResumeWorkflow`) should automatically open the appropriate creation dialog (Bullet or Skill) with the keyword pre-filled.
- **URL Contract:**
  - `?job={id}&autoCreate=bullet&keyword={text}`
  - `?job={id}&autoCreate=skill&keyword={text}`

### 4. Auto-Add/Auto-Create Logic (BuildResumeWorkflow)
- **Current State:** Handles `autoAdd` for existing items.
- **Target State:** Handle `autoCreate` parameters to trigger `handleOpenCreateBulletDialog` or `handleOpenCreateSkillDialog`.

## Proposed Component Changes

### client/src/features/resumes/components/build-resume/TailoringPanel.tsx
- Add state for the active keyword being acted upon.
- Replace direct `onOpenCreateBullet` call with a menu trigger.
- Add `onOpenCreateSkill` prop.

### client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx
- Integrate `SkillEditModal` (or equivalent).
- Add `handleOpenCreateSkillDialog` similar to `handleOpenCreateBulletDialog`.
- Expand `useEffect` for URL params to handle `autoCreate` and `keyword`.

### client/src/features/jobs/components/JobAnalysisView.tsx
- Update `handleAction` to support `ActionType.CREATE_CONTENT`.
- Determine whether a keyword should default to skill or bullet based on its category (TECHNICAL/TOOL -> Skill, SOFT -> Bullet usually).

## Success Criteria
1. User can add a content gap keyword as a Skill from the Tailoring Panel.
2. User can add a content gap keyword as a Bullet from the Tailoring Panel.
3. User is redirected from Job Analysis to Resume Builder with a pre-filled creation dialog open.
4. Newly created skills are automatically added to the active resume draft.
