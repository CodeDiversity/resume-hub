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
  - src/app/layout.tsx
  - src/theme/theme.ts
  - src/components/forms/email-form.tsx
  - src/components/forms/questions-form.tsx
  - src/components/forms/success-message.tsx
  - src/components/ui/LandingPage.tsx
  - src/app/page.tsx
autonomous: true
user_setup:
  - service: postgresql
    why: "Database storage for leads"
    env_vars:
      - name: DATABASE_URL
        source: "PostgreSQL connection string (local Docker or Supabase)"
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
    Set up Prisma and Server Action:

    1. Create prisma/schema.prisma:
    - Lead model: id (cuid), email (unique), roleSeeking, volume, currentTool, createdAt

    2. Create src/lib/db.ts:
    - Export Prisma client singleton

    3. Create src/lib/actions.ts with submitLead Server Action:
    - Use Zod to validate: email (email format), roleSeeking, volume, currentTool (all required)
    - Handle P2002 Prisma error for duplicate emails
    - Return { success: true } or { errors: {...}, message: string }

    Run: npx prisma generate, npx prisma db push
  </action>
  <verify>
    prisma generate succeeds, TypeScript compiles without errors
  </verify>
  <done>
    Database schema supports lead storage with unique email constraint, Server Action validates and stores leads
  </done>
</task>

<task type="auto">
  <name>Task 2: MUI Setup and Theme</name>
  <files>src/app/layout.tsx, src/theme/theme.ts</files>
  <action>
    Set up MUI with styled-components:

    1. Install MUI:
       npm install @mui/material @emotion/react @emotion/styled styled-components
       npm install @mui/icons-material

    2. Create src/theme/theme.ts:
    - MUI theme with bold, distinctive styling
    - Custom colors, typography per locked decisions

    3. Update src/app/layout.tsx:
    - Add ThemeProvider wrapper
    - Add CssBaseline
  </action>
  <verify>
    npm run dev starts without errors
  </verify>
  <done>
    MUI configured with custom theme
  </done>
</task>

<task type="auto">
  <name>Task 3: Landing Page and Form Components</name>
  <files>src/components/ui/LandingPage.tsx, src/components/forms/email-form.tsx, src/components/forms/questions-form.tsx, src/components/forms/success-message.tsx, src/app/page.tsx</files>
  <action>
    Create landing page and forms with MUI:

    1. Create src/components/ui/LandingPage.tsx:
    - Value proposition section with headline "Land more interviews with resumes that match the job"
    - Bold, distinctive styling (strong colors, larger typography - NOT generic/minimal)
    - Embed EmailForm component below fold

    2. Create src/components/forms/email-form.tsx (Client Component):
    - MUI TextField for email input
    - Inline validation on change (real-time feedback)
    - On valid email, transition to QuestionsForm

    3. Create src/components/forms/questions-form.tsx (Client Component):
    - Hidden email field passed from EmailForm
    - 3 multiple choice questions (MUI RadioGroup):
      - Role seeking: Frontend, Backend, Full-stack, Mobile, DevOps, Data, Other
      - Volume: Just started, 1-5 apps/week, 5-20 apps/week, 20+ apps/week
      - Current tool: Word, Google Docs, LinkedIn, Resume builders, ATS platforms, Not using any
    - MUI LinearProgress for progress indicator (1/3, 2/3, 3/3)
    - Use useActionState to call submitLead Server Action
    - Show inline validation errors per field
    - On success, show SuccessMessage component

    4. Create src/components/forms/success-message.tsx:
    - Replace form with success message
    - Include: what happens next / timeline (e.g., "We'll reach out in 1-2 weeks")
    - Community link (e.g., "Join our community" link)

    5. Create src/app/page.tsx:
    - Server Component that renders LandingPage
  </action>
  <verify>
    npm run build succeeds, pages render without console errors
  </verify>
  <done>
    Complete flow: landing page -> email capture -> 3 questions -> success message, progress shows during questions
  </done>
</task>

</tasks>

<verification>
- Landing page loads with value proposition headline visible
- MUI TextField accepts valid email, shows inline error for invalid format
- On valid email, transitions to question form
- MUI LinearProgress visible (1/3 initially)
- All 3 questions render with MUI RadioGroup multiple choice options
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
