---
phase: quick
plan: 23
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx
  - client/src/features/resumes/components/build-resume/steps/SelectSkillsStep.tsx
autonomous: true
requirements: []
must_haves:
  truths:
    - "User selects a job in PersonalInfoStep, matching skills auto-check in SkillsStep"
    - "User can use Select All button for each skill category (Technical, Tool, Soft)"
    - "Manual skill selection still works alongside auto-selected skills"
  artifacts:
    - path: "client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx"
      provides: "Auto-check matching skills when job is selected"
      contains: "useEffect that watches jobId and auto-selects matching skills"
    - path: "client/src/features/resumes/components/build-resume/steps/SelectSkillsStep.tsx"
      provides: "Select All buttons per skill category"
      contains: "Select All button for each category header"
  key_links:
    - from: "PersonalInfoStep"
      to: "SkillsStep"
      via: "draft.metadata.jobId triggers useEffect in BuildResumeWorkflow"
      pattern: "useEffect.*jobId.*setSelectedSkillIds"
    - from: "SelectSkillsStep category header"
      to: "skill checkboxes"
      via: "onSelectedSkillIdsChange callback"
      pattern: "handleSelectAllCategory.*setSelectedSkillIds"
---

<objective>
Add auto-checkmark matching skills in build resume workflow when a job is selected, plus add "Select All" buttons for each skill category.
</objective>

<context>
@client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx
@client/src/features/resumes/components/build-resume/steps/SelectSkillsStep.tsx
@client/src/features/resumes/utils/clientMatcher.ts
@client/src/services/jobs.ts
@client/src/services/skills.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Add auto-check matching skills when job is selected</name>
  <files>client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx</files>
  <action>
1. Import `analyzeJobMatch` from `@/features/resumes/utils/clientMatcher`
2. In BuildResumeWorkflow, create a `useEffect` that watches `draft.metadata.jobId` and `skills`
3. When jobId changes from null/undefined to a valid job:
   - Get the selectedJob from jobs array
   - Call `analyzeJobMatch(job, [], selectedSkills, [], [])` with empty selections to get matching keywords
   - Extract skill IDs from user's skills that match any of the job's keywords (by canonicalId)
   - Auto-select those matching skill IDs by calling `actions.setSelectedSkillIds` with the union of existing selections and matched skill IDs
4. Only auto-select once per job selection (use a ref or compare previous jobId to avoid re-running)
5. Skills are already available from `useResumeBuilder` hook - no additional fetch needed
  </action>
  <verify>
    <automated>MISSING - No existing test for auto-checkmark matching. Create test in BuildResumeWorkflow.test.tsx for job-skill auto matching behavior.</automated>
  </verify>
  <done>
    When user selects a job in PersonalInfoStep and navigates to SkillsStep, skills matching the job's keywords are pre-checked. User can still manually toggle any skill.
  </done>
</task>

<task type="auto">
  <name>Task 2: Add "Select All" buttons for each skill category</name>
  <files>client/src/features/resumes/components/build-resume/steps/SelectSkillsStep.tsx</files>
  <action>
1. Add "Select All" / "Deselect All" button next to each category header (TECHNICAL, TOOL, SOFT)
2. Use MUI Button component with size="small" and variant="text"
3. The button should toggle all skills in that category:
   - If some are selected: select all (or deselect all - choose "Select All" that selects remaining)
   - Button label: "Select All ({count})" or "All Selected"
4. Add state or compute per-category selected counts to update button label dynamically
5. Keep the existing checkbox UI and functionality intact
  </action>
  <verify>
    <automated>MISSING - Create or update test in SelectSkillsStep.test.tsx for select-all functionality</automated>
  </verify>
  <done>
    Each skill category (Technical, Tool, Soft) has a "Select All" button that toggles all skills in that category. Button shows count of remaining skills to select.
  </done>
</task>

</tasks>

<verification>
- [ ] Build passes: `npm run lint:ci && npm run build` from client directory
- [ ] Skills matching job keywords are auto-checked when job is selected
- [ ] Select All buttons work for each category
- [ ] Manual skill selection still works alongside auto-selection
</verification>

<success_criteria>
- User selects a job in PersonalInfoStep
- Navigates to SkillsStep
- Matching skills are automatically checked
- User can use "Select All" per category to quickly select all skills in a category
</success_criteria>

<output>
After completion, create .planning/quick/23-auto-checkmark-matching-skills-in-build-/23-SUMMARY.md
</output>
