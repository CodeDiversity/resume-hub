# Phase 0: Validation - Research

**Researched:** 2026-02-22
**Domain:** Landing page + email capture with Next.js 16, PostgreSQL, Prisma
**Confidence:** HIGH

## Summary

Phase 0 is a validation landing page that collects user emails and metadata through a two-section form. The implementation uses Next.js 16 App Router with Server Actions for form handling, Prisma with PostgreSQL for storage, and Tailwind CSS for styling. Key technical decisions: use Client Components for form state management, Server Actions for validation and database operations, Zod for schema validation, and inline validation for real-time feedback.

**Primary recommendation:** Use Next.js Server Actions with `useActionState` for form handling - this provides progressive enhancement, built-in loading states, and clean integration with React Hook Form + Zod for validation.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Landing page design:**
- Layout: Scroll to form — value proposition section first, then capture form below
- Headline: Outcome-focused — "Land more interviews with resumes that match the job"
- Visual style: Bold and distinctive (not generic/minimal)
- CTA: Solid button with clear hover state

**Form UX:**
- Structure: Two sections — email first, then 3 questions in a separate section
- Validation: Inline (real-time feedback as they type)
- Question inputs: Multiple choice for all 3 questions (role seeking, volume, current tool)
- Progress: Show progress indicator for the question section

**Data handling:**
- Storage: Database (PostgreSQL with Prisma)
- Email validation: Format check only (standard email regex)
- Metadata: Required fields only (email, role, volume, tool) — no extra tracking
- Duplicates: Block duplicates — show error if email already submitted

**Success state:**
- Presentation: On-page message (stay on same page, replace form with success)
- Content: With next steps — include what happens next / timeline
- Additional: Community link (opportunity to join community/mailing list)
- Visual: Replace form with success message

### Claude's Discretion
- Loading states, exact styling details, error handling specifics
- Database choice: local PostgreSQL or Supabase (see open questions)

### Deferred Ideas (OUT OF SCOPE)
None — all discussion stayed within Phase 0 scope (landing page + email capture for validation)
</user_constraints>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Next.js | 16.x | App framework | User preference - easy deploy |
| React | 19.x | UI library | Comes with Next.js 16 |
| TypeScript | 5.x | Type safety | Standard in Next.js projects |
| MUI (Material UI) | 5.x | UI Components | User preference |
| styled-components | 6.x | Styling | User preference |
| Prisma | 6.x | ORM | Type safety, migrations |
| PostgreSQL | latest | Database | User preference |

### Form Handling
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| react-hook-form | 7.x | Form state management | Standard for React forms |
| zod | 3.x | Schema validation | Works with React Hook Form |
| @hookform/resolvers | latest | Zod integration | Official recommended resolver |

**Installation:**
```bash
# Create Next.js app
npx create-next-app@latest resume-hub --typescript --eslint --app --no-tailwind
cd resume-hub

# Install dependencies
npm install @mui/material @emotion/react @emotion/styled styled-components
npm install react-hook-form zod @hookform/resolvers
npm install prisma @prisma/client
npx prisma init
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Landing page (Server Component)
│   └── globals.css        # Tailwind imports
├── components/
│   └── forms/
│       ├── EmailForm.tsx      # Email capture (Client Component)
│       ├── QuestionsForm.tsx  # 3-question form (Client Component)
│       └── SuccessMessage.tsx # Success state
├── lib/
│   ├── actions.ts          # Server Actions for form submission
│   └── db.ts               # Prisma client
└── prisma/
    └── schema.prisma       # Database schema
```

### Pattern 1: Server Actions for Form Submission

**What:** Use Next.js Server Actions to handle form submissions on the server

**Example:**
```typescript
// src/lib/actions.ts
'use server'

import { z } from 'zod'
import prisma from '@/lib/db'

const leadSchema = z.object({
  email: z.string().email('Invalid email address'),
  roleSeeking: z.string().min(1, 'Please select a role'),
  volume: z.string().min(1, 'Please select application volume'),
  currentTool: z.string().min(1, 'Please select your current tool'),
})

export async function submitLead(prevState: any, formData: FormData) {
  const validatedFields = leadSchema.safeParse({
    email: formData.get('email'),
    roleSeeking: formData.get('roleSeeking'),
    volume: formData.get('volume'),
    currentTool: formData.get('currentTool'),
  })

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Please fix the errors above',
    }
  }

  try {
    await prisma.lead.create({
      data: validatedFields.data,
    })
    return { success: true, message: '' }
  } catch (error: any) {
    if (error.code === 'P2002') {
      return {
        errors: { email: ['This email has already been submitted'] },
        message: 'Duplicate email',
      }
    }
    return { errors: {}, message: 'Failed to submit. Please try again.' }
  }
}
```

### Pattern 2: Multi-Step Form with Progress

**What:** Split forms into steps, showing progress indicator

**Example:**
```typescript
// src/components/forms/EmailForm.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { TextField, Button, LinearProgress } from '@mui/material'

export function EmailForm() {
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [step, setStep] = useState<'email' | 'questions'>('email')

  const validateEmail = (value: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(value)) {
      setEmailError('Please enter a valid email')
      return false
    }
    setEmailError('')
    return true
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateEmail(email)) {
      setStep('questions')
    }
  }

  if (step === 'questions') {
    return <QuestionsForm email={email} />
  }

  return (
    <form onSubmit={handleSubmit}>
      <TextField
        type="email"
        label="Email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value)
          if (emailError) validateEmail(e.target.value)
        }}
        error={!!emailError}
        helperText={emailError}
        fullWidth
      />
      <Button type="submit" variant="contained">
        Continue
      </Button>
    </form>
  )
}
```

## Common Pitfalls

### Pitfall 1: Duplicate Email Handling
**What goes wrong:** User submits same email twice, gets generic error or duplicates

**How to avoid:** Add unique index on email in Prisma schema, catch P2002 error code

### Pitfall 2: Form State Not Persisted Between Steps
**What goes wrong:** User enters email, moves to questions, but email is lost

**How to avoid:** Pass email as hidden field or prop to questions form

### Pitfall 3: Inline Validation Not Working
**What goes wrong:** Validation errors show only after submit, not as user types

**How to avoid:** Use onChange handlers for real-time validation

## Prisma Schema for Leads

```prisma
// prisma/schema.prisma

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model Lead {
  id          String   @id @default(cuid())
  email       String   @unique
  roleSeeking String
  volume      String
  currentTool String
  createdAt   DateTime @default(now())

  @@index([email])
}
```

## Open Questions

### Database Choice: Local PostgreSQL vs Supabase

**Option A: Local PostgreSQL (Docker)**
```bash
# Run PostgreSQL in Docker
docker run -d --name resume-hub-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=resume-hub -p 5432:5432 postgres
# DATABASE_URL: postgresql://postgres:postgres@localhost:5432/resume-hub
```
- Pros: Free, full control, no cloud setup
- Cons: Not accessible from deployed site

**Option B: Supabase**
- Pros: Cloud-hosted, accessible from deployed site, free tier
- Cons: Requires cloud setup

**Recommendation for Phase 0:** Start with Supabase - it will work both locally and when deployed, making the transition to production easier.

## Sources

### Primary (HIGH confidence)
- [Next.js 16 App Router Documentation](https://nextjs.org/docs/app/building-your-application/routing)
- [Next.js Server Actions](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions)
- [Prisma Schema Documentation](https://www.prisma.io/docs/orm/prisma-schema)

### Secondary (MEDIUM confidence)
- [React Hook Form with Zod](https://www.react-hook-form.com/get-started/#quickstart)
- [Zod Documentation](https://zod.dev/)

## Metadata

**Confidence breakdown:**
- Standard Stack: HIGH - Next.js 16, Tailwind, Prisma are well-documented
- Architecture: HIGH - Server Actions pattern is the recommended approach
- Pitfalls: MEDIUM - Based on common patterns

**Research date:** 2026-02-22
**Valid until:** 30 days (stable patterns)
