---
phase: 00-validation
plan: '01'
type: execute
wave: 1
depends_on: []
files_modified:
  - prisma/schema.prisma
  - src/lib/db.ts
  - src/lib/actions.ts
  - src/app/page.tsx
  - src/app/layout.tsx
  - src/app/globals.css
  - src/components/forms/email-form.tsx
  - src/components/forms/questions-form.tsx
  - src/components/forms/success-message.tsx
  - src/components/ui/button.tsx
  - src/components/ui/input.tsx
  - src/components/ui/form.tsx
  - src/components/ui/progress.tsx
  - src/components/ui/radio-group.tsx
  - src/components/ui/label.tsx
autonomous: true
user_setup:
  - service: postgresql
    why: "Database storage for leads"
    env_vars:
      - name: DATABASE_URL
        source: "PostgreSQL connection string (e.g., from Supabase, Neon, or local Docker)"
must_haves:
  truths:
    - "User sees landing page with clear value proposition about resume tailoring"
    - "User can enter email address in capture form"
    - "User answers 3 questions: role seeking, volume of applications, current tool"
    - "System stores email with metadata (role, volume, tool, timestamp) for follow-up"
  artifacts:
    - path: "prisma/schema.prisma"
      provides: "Lead model with unique email constraint"
      contains: "model Lead"
    - path: "src/lib/actions.ts"
      provides: "Server Action for lead submission with Zod validation"
      exports: ["submitLead"]
    - path: "src/app/page.tsx"
      provides: "Landing page with value proposition and form container"
    - path: "src/components/forms/email-form.tsx"
      provides: "Email capture with inline validation"
      exports: ["EmailForm"]
    - path: "src/components/forms/questions-form.tsx"
      provides: "3-question form with progress indicator"
      exports: ["QuestionsForm"]
    - path: "src/components/forms/success-message.tsx"
      provides: "Success state with next steps and community link"
      exports: ["SuccessMessage"]
  key_links:
    - from: "email-form.tsx"
      to: "questions-form.tsx"
      via: "React state transition on valid email"
    - from: "questions-form.tsx"
      to: "actions.ts/submitLead"
      via: "useActionState formAction"
    - from: "actions.ts/submitLead"
      to: "prisma/Lead"
      via: "prisma.lead.create()"
      pattern: "prisma\\.lead\\.create"
---

<objective>
Create a validation landing page that collects user emails and metadata to validate problem/solution with real users.
</objective>

<execution_context>
@/Users/dev/.claude/get-shit-done/workflows/execute-plan.md
@/Users/dev/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/phases/00-validation/00-CONTEXT.md
@.planning/phases/00-validation/00-RESEARCH.md
</context>

<tasks>

<task type="auto">
  <name>Task 1: Database Schema and Server Action</name>
  <files>prisma/schema.prisma, src/lib/db.ts, src/lib/actions.ts</files>
  <action>
    Create Prisma schema with Lead model:
    - id (cuid, primary key)
    - email (string, unique)
    - roleSeeking (string)
    - volume (string)
    - currentTool (string)
    - createdAt (datetime, default now)

    Create src/lib/db.ts to export Prisma client singleton.

    Create src/lib/actions.ts with submitLead Server Action:
    - Use Zod to validate: email (email format), roleSeeking, volume, currentTool (all required)
    - Handle P2002 Prisma error for duplicate emails
    - Return { success: true } or { errors: {...}, message: string }
  </action>
  <verify>
    prisma generate succeeds, TypeScript compiles without errors
  </verify>
  <done>
    Database schema supports lead storage with unique email constraint, Server Action validates and stores leads
  </done>
</task>

<task type="auto">
  <name>Task 2: Landing Page and Form Components</name>
  <files>src/app/page.tsx, src/components/forms/email-form.tsx, src/components/forms/questions-form.tsx, src/components/forms/success-message.tsx</files>
  <action>
    Create src/app/page.tsx (Server Component):
    - Value proposition section with headline "Land more interviews with resumes that match the job"
    - Bold, distinctive styling (not generic/minimal)
    - Embed EmailForm component below fold

    Create src/components/forms/email-form.tsx (Client Component):
    - Email input with inline validation (real-time feedback as they type)
    - Validate email format on change
    - On valid email, transition to QuestionsForm

    Create src/components/forms/questions-form.tsx (Client Component):
    - Hidden email field passed from EmailForm
    - 3 multiple choice questions:
      - Role seeking (Frontend, Backend, Full-stack, Mobile, DevOps, Data, Other)
      - Volume (Just started, 1-5 apps/week, 5-20 apps/week, 20+ apps/week)
      - Current tool (Word, Google Docs, LinkedIn, Resume builders, ATS platforms, Not using any)
    - Progress indicator (shadcn/ui Progress) - show 1/3, 2/3, 3/3 as user advances
    - Use useActionState to call submitLead Server Action
    - Show inline validation errors per field
    - On success, show SuccessMessage component

    Create src/components/forms/success-message.tsx:
    - Replace form with success message
    - Include: what happens next / timeline (e.g., "We'll reach out in 1-2 weeks")
    - Community link (e.g., "Join our community" link)
  </action>
  <verify>
    npm run build succeeds, pages render without console errors
  </verify>
  <done>
    Complete flow: landing page -> email capture -> 3 questions -> success message, progress shows during questions
  </done>
</task>

<task type="auto">
  <name>Task 3: shadcn/ui Components and Styling</name>
  <files>src/components/ui/button.tsx, src/components/ui/input.tsx, src/components/ui/form.tsx, src/components/ui/progress.tsx, src/components/ui/radio-group.tsx, src/components/ui/label.tsx, src/app/globals.css</files>
  <action>
    Install and configure shadcn/ui components:
    - Run shadcn init if needed
    - Add: button, input, form, progress, radio-group, label

    Style according to locked decisions:
    - CTA: Solid button with clear hover state
    - Visual style: Bold and distinctive (use strong colors, larger typography, or unique layout - NOT generic/minimal)
    - Use Tailwind for all styling in globals.css

    Ensure inline validation feedback is visible (red text below invalid fields)
    Ensure progress bar is visible during question flow
  </verify>
  <verify>
    shadcn components installed, npm run build succeeds
  </verify>
  <done>
    All required shadcn/ui components installed and properly styled, bold visual style implemented
  </done>
</task>

</tasks>

<verification>
- Landing page loads with value proposition headline visible
- Email form accepts valid email, shows inline error for invalid format
- On valid email, transitions to question form
- Progress indicator visible (1/3 initially)
- All 3 questions render with multiple choice options
- Progress updates as user completes questions
- On submit, lead is stored in database
- On duplicate email, inline error shows "This email has already been submitted"
- On success, form is replaced with success message containing next steps and community link
</verification>

<success_criteria>
1. User sees landing page with clear value proposition about resume tailoring
2. User can enter email address in capture form
3. User answers 3 questions: role seeking, volume of applications, current tool
4. System stores email with metadata (role, volume, tool, timestamp) for follow-up
5. Duplicate emails are blocked with clear error message
6. Success state shows next steps and community link
</success_criteria>

<output>
After completion, create `.planning/phases/00-validation/01-landing-page-SUMMARY.md`
</output>
