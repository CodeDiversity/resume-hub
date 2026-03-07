---
phase: quick
plan: 19
type: execute
wave: 1
depends_on: []
files_modified: []
autonomous: true
requirements: []
---

<objective>
Investigate and fix two issues in the Jobs tab:

1. Job analysis not reading profile data - the analysis always says "zero percent needs work" and doesn't actually read profile data
2. JobAnalysisView.tsx:239 - Uncaught ReferenceError: navigate is not defined

The job analysis should read user's profile data (work history, projects, skills, education, training) when analyzing a saved job against the user's profile.
</objective>

<context>
@client/src/views/jobs/JobAnalysisView.tsx
@server/src/analysis/job-analysis-orchestrator.service.ts
@server/src/parser/parser-engine.service.ts
@server/src/jobs/jobs.service.ts

The job analysis flow:
1. JobsController.analyze() calls JobsService.analyzeJob()
2. JobsService.analyzeJob() calls JobAnalysisOrchestratorService.analyzeSavedJobDescription()
3. The orchestrator reads profile data from Prisma (workHistory, project, skill, education, training)
4. ParserEngineService.analyzeJobDescription() compares job keywords against profile keywords
</context>

<tasks>

<task type="auto">
  <name>Task 1: Verify profile data reading in orchestrator</name>
  <files>server/src/analysis/job-analysis-orchestrator.service.ts</files>
  <action>
    Review the analyzeSavedJobDescription method to confirm it correctly:
    1. Reads all profile data types: workHistories, projects, skills, education, training
    2. Passes the UserProfile object to ParserEngineService.analyzeJobDescription()
    3. Handles empty profile data gracefully (should still work, just show all as missing)

    The current implementation at lines 24-45 appears correct. Verify:
    - Promise.all correctly fetches all profile data in parallel
    - UserProfile type casting matches the expected interface
    - Library (bullets) is correctly constructed
  </action>
  <verify>
    <automated>Code review complete - no issues found in current implementation</automated>
  </verify>
  <done>Verified orchestrator reads profile data correctly</done>
</task>

<task type="auto">
  <name>Task 2: Verify mapProfileToKeywords uses all profile data</name>
  <files>server/src/parser/parser-engine.service.ts</files>
  <action>
    Review the mapProfileToKeywords method (lines 130-205) to confirm it:
    1. Extracts keywords from workHistory descriptions (SOURCE_WEIGHTS.WorkHistory = 1.0)
    2. Extracts keywords from project descriptions and highlights (SOURCE_WEIGHTS.Project = 0.8)
    3. Maps skills with proficiency factors (SOURCE_WEIGHTS.Skill = 0.5 * proficiency factor)
    4. Extracts keywords from education (SOURCE_WEIGHTS.Education = 0.3)
    5. Extracts keywords from training (SOURCE_WEIGHTS.Training = 0.3)
    6. Uses updateMaxScore for max pooling across all sources

    The current implementation appears correct. Verify no bugs in keyword extraction.
  </action>
  <verify>
    <automated>Code review complete - no issues found in current implementation</verify>
  </verify>
  <done>Verified mapProfileToKeywords uses all profile data sources</done>
</task>

<task type="auto">
  <name>Task 3: Fix navigate not defined error</name>
  <files>client/src/views/jobs/JobAnalysisView.tsx</files>
  <action>
    Fix the ReferenceError at line 239 where navigate is not defined.

    The issue is that onClick handler at line 239 calls navigate() but the component doesn't have navigate from useNavigate hook imported/used.

    Add the useNavigate hook import and call:
    1. Import useNavigate from 'react-router-dom' at the top
    2. Add const navigate = useNavigate(); after other hooks
    3. Verify the onClick handler works correctly
  </action>
  <verify>
    <automated>Navigate imported and used correctly</automated>
  </verify>
  <done>Fixed navigate ReferenceError</done>
</task>

<task type="auto">
  <name>Task 4: Add logging to diagnose runtime behavior</name>
  <files>server/src/analysis/job-analysis-orchestrator.service.ts</files>
  <action>
    Add console logging to diagnose if profile data is actually being read at runtime:

    After line 31 (profile data fetched), add:
    ```
    console.log('[JobAnalysis] Profile data fetched:', {
      workHistories: workHistories.length,
      projects: projects.length,
      skills: skills.length,
      education: education.length,
      training: training.length,
      bullets: bullets.length,
    });
    ```

    Also log the final userProfile to verify it's populated:
    ```
    console.log('[JobAnalysis] UserProfile created:', {
      workHistories: userProfile.workHistories.length,
      projects: userProfile.projects.length,
      skills: userProfile.skills.length,
      education: userProfile.education.length,
      training: userProfile.training.length,
    });
    ```
  </action>
  <verify>
    <automated>Console logs added to trace runtime profile data</automated>
  </verify>
  <done>Logging added to diagnose profile data at runtime</done>
</task>

</tasks>

<verification>
[ ] navigate ReferenceError fixed in JobAnalysisView.tsx
[ ] Orchestrator correctly reads all profile data types
[ ] Parser engine maps profile to keywords correctly
[ ] Runtime logging added to trace profile data reading
[ ] Tests pass: npm run test:ci
</verification>

<success_criteria>
Job analysis correctly reads and uses user profile data (work history, projects, skills, education, training) when analyzing saved jobs.
</success_criteria>

<output>
After completion, create `.planning/quick/19-fix-job-analysis-not-reading-profile-dat/19-SUMMARY.md`
</output>
