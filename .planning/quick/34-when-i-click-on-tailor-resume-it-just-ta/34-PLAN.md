---
phase: quick
plan: 34
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/features/jobs/components/JobCard.tsx
autonomous: true
requirements: []
must_haves:
  truths:
    - "Clicking Tailor Resume on Jobs page navigates to Build Resume page with job parameter"
  artifacts:
    - path: "client/src/features/jobs/components/JobCard.tsx"
      provides: "JobCard with Tailor Resume button"
      contains: "navigate.*resumes/build"
  key_links:
    - from: "JobCard.tsx"
      to: "/resumes/build"
      via: "navigate()"
      pattern: "navigate.*resumes/build"
---

<objective>
Fix the Tailor Resume button navigation on the Jobs page (JobCard component).

The button incorrectly navigates to `/build-resume` instead of `/resumes/build`.
</objective>

<execution_context>
@/Users/michaelrobert/.claude/get-shit-done/workflows/execute-plan.md
</execution_context>

<context>
The JobCard component (rendered in JobList on the Jobs page) has a "Tailor Resume" button that navigates to the wrong URL. The current code uses `/build-resume` but the correct route is `/resumes/build` as defined in routes.tsx.
</context>

<tasks>

<task type="auto">
  <name>Task 1: Fix Tailor Resume route path</name>
  <files>client/src/features/jobs/components/JobCard.tsx</files>
  <action>Change line 132 from `navigate(\`/build-resume?job=${job.id}\`)` to `navigate(\`/resumes/build?job=${job.id}\`)`</action>
  <verify>
    <automated>npm test -- --run src/features/jobs/components/__tests__/JobCard.test.tsx 2>&1 | tail -20</automated>
  </verify>
  <done>Tailor Resume button navigates to /resumes/build?job={id} instead of /build-resume</done>
</task>

</tasks>

<verification>
Run the JobCard tests to verify the fix.
</verification>

<success_criteria>
- Tailor Resume button navigates to /resumes/build?job={job.id}
- Tests pass
</success_criteria>

<output>
After completion, create `.planning/quick/34-when-i-click-on-tailor-resume-it-just-ta/34-SUMMARY.md`
</output>
