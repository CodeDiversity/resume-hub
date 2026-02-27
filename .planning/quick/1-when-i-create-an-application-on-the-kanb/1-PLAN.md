---
phase: quick
plan: 1
type: execute
wave: 1
depends_on: []
files_modified:
  - server/src/applications/applications.service.ts
autonomous: true
requirements:
  - BUGFIX-001
must_haves:
  truths:
    - "Creating an application via kanban board returns 200 instead of 500"
    - "Server validates jobId belongs to authenticated user before creating application"
    - "Proper error message returned when jobId is invalid or belongs to another user"
  artifacts:
    - path: "server/src/applications/applications.service.ts"
      provides: "Application creation with job ownership validation"
      min_lines: 40
  key_links:
    - from: "applications.service.ts create()"
      to: "prisma.job"
      via: "ownership validation query"
      pattern: "prisma\\.job\\.findFirst"
---

<objective>
Fix 500 error when creating an application on the kanban board. The issue is that the server doesn't validate that the jobId belongs to the authenticated user before creating the application.

Purpose: Add ownership validation to prevent foreign key constraint errors and improve error handling
Output: Working application creation with proper validation
</objective>

<execution_context>
@/Users/michaelrobert/.claude/get-shit-done/workflows/execute-plan.md
</execution_context>

<context>
@/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/applications/applications.service.ts
@/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/applications/dto/create-application.dto.ts
@/Users/michaelrobert/Documents/GitHub/resume-hub/server/prisma/schema.prisma
</context>

<tasks>

<task type="auto">
  <name>Task 1: Add job ownership validation to application creation</name>
  <files>server/src/applications/applications.service.ts</files>
  <action>
    Modify the `create` method in ApplicationsService to:
    1. First verify the job exists AND belongs to the authenticated user by calling `this.prisma.job.findFirst({ where: { id: jobId, userId } })`
    2. If job not found or doesn't belong to user, throw BadRequestException with message "Job not found or does not belong to user"
    3. Only proceed to create application if job ownership is verified

    Keep the existing include: { job: true } to return the job data in the response.
  </action>
  <verify>
    <automated>MISSING — No existing test for applications service create method. Run server and test manually via curl or UI.</automated>
  </verify>
  <done>
    Valid jobId owned by user returns 201 with application object. Invalid jobId or job owned by another user returns 400 with clear error message.
  </done>
</task>

</tasks>

<verification>
1. Start the server: cd server && npm run start:dev
2. Using authenticated session, create application with valid jobId - should return 201
3. Create application with non-existent jobId - should return 400 with error message
4. Create application with jobId owned by different user - should return 400 with error message
</verification>

<success_criteria>
Creating an application on the kanban board returns success (not 500) for valid requests, and returns a proper 400 error with message for invalid jobId.
</success_criteria>

<output>
After completion, create `.planning/quick/1-when-i-create-an-application-on-the-kanb/1-SUMMARY.md`
</output>
