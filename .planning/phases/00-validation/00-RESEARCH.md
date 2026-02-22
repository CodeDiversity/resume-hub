# Phase 0: Validation - Research

**Researched:** 2026-02-22
**Domain:** Landing page + email capture with Next.js 16, PostgreSQL, Prisma
**Confidence:** HIGH

## Summary

Phase 0 is a validation landing page that collects user emails and metadata through a two-section form. The implementation uses Next.js 16 App Router with Server Actions for form handling, Prisma with PostgreSQL for storage, and shadcn/ui components for the UI. Key technical decisions: use Client Components for form state management, Server Actions for validation and database operations, Zod for schema validation, and inline validation with useActionState for real-time feedback.

**Primary recommendation:** Use Next.js Server Actions with useActionState for form handling - this provides progressive enhancement, built-in loading states, and clean integration with React Hook Form + Zod for validation.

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
- Storage: Database (PostgreSQL with Prisma - same stack as Phase 1)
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

### Deferred Ideas (OUT OF SCOPE)
None — all discussion stayed within Phase 0 scope (landing page + email capture for validation)
</user_constraints>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Next.js | 16.x | App framework | Official Next.js 16 with App Router |
| React | 19.x | UI library | Comes with Next.js 16 |
| TypeScript | 5.x | Type safety | Standard in Next.js projects |
| Tailwind CSS | 3.x | Styling | Specified in stack |
| shadcn/ui | latest | UI components | Specified in stack |

### Form Handling
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| react-hook-form | 7.x | Form state management | Standard for React forms |
| zod | 3.x | Schema validation | Works well with React Hook Form |
| @hookform/resolvers | latest | Zod integration | Official recommended resolver |

### Database
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Prisma | 6.x | ORM | Specified in stack |
| PostgreSQL | latest | Database | Specified in stack |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @radix-ui/react-radio-group | latest | Radio buttons | For multiple choice questions |
| @radix-ui/react-progress | latest | Progress bar | For progress indicator |
| lucide-react | latest | Icons | For form icons |

**Installation:**
```bash
npx create-next-app@latest resume-hub --typescript --tailwind --eslint
cd resume-hub
npx shadcn@latest init
npx shadcn@latest add button input form progress radio-group
npm install react-hook-form zod @hookform/resolvers
npm install prisma @prisma/client
npx prisma init
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── app/
│   ├── layout.tsx          # Root layout with providers
│   ├── page.tsx            # Landing page (Server Component)
│   └── globals.css        # Tailwind imports
├── components/
│   └── forms/
│       ├── email-form.tsx      # Email capture form (Client Component)
│       ├── questions-form.tsx  # 3-question form (Client Component)
│       └── success-message.tsx # Success state component
├── lib/
│   ├── actions.ts          # Server Actions for form submission
│   └── db.ts               # Prisma client instance
└── prisma/
    └── schema.prisma       # Database schema
```

### Pattern 1: Server Actions for Form Submission

**What:** Use Next.js Server Actions to handle form submissions on the server

**When to use:** When you need to validate and store form data, especially with progressive enhancement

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

**Source:** [Next.js Server Actions Documentation](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions)

### Pattern 2: Client Component Form with useActionState

**What:** Use React's useActionState hook to handle form state, validation errors, and loading states

**When to use:** When you need inline validation feedback and loading states

**Example:**
```typescript
// src/components/forms/questions-form.tsx
'use client'

import { useActionState } from 'react'
import { useForm } from 'react-hook-form'
import { submitLead } from '@/lib/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Progress } from '@/components/ui/progress'

const initialState = {
  errors: {},
  message: '',
  success: false,
}

export function QuestionsForm({ email }: { email: string }) {
  const [state, formAction, pending] = useActionState(submitLead, initialState)
  // ... render form with validation errors

  if (state.success) {
    return <SuccessMessage />
  }

  return (
    <form action={formAction}>
      <input type="hidden" name="email" value={email} />
      {/* Question fields with inline errors */}
      <Progress value={66} className="mb-4" />
      {/* ... submit button with pending state */}
    </form>
  )
}
```

**Source:** [React useActionState Documentation](https://react.dev/reference/react/useActionState)

### Pattern 3: Multi-Step Form with Progress

**What:** Split forms into steps, showing progress indicator

**When to use:** When you have multiple sections (email first, then questions)

**Example:**
```typescript
// src/components/forms/email-form.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
// ... imports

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

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateEmail(email)) {
      setStep('questions')
    }
  }

  if (step === 'questions') {
    return <QuestionsForm email={email} />
  }

  return (
    <form onSubmit={handleEmailSubmit}>
      <Input
        type="email"
        placeholder="Enter your email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value)
          if (emailError) validateEmail(e.target.value)
        }}
      />
      {emailError && <p className="text-sm text-red-500">{emailError}</p>}
      <Button type="submit">Continue</Button>
    </form>
  )
}
```

### Anti-Patterns to Avoid

- **Using API routes instead of Server Actions:** Server Actions provide better type safety and work with progressive enhancement
- **Client-side only validation without server validation:** Always validate on server for security
- **Storing validation state only in useState:** Use react-hook-form for complex forms, useActionState for simple ones
- **Not handling duplicate emails at database level:** Use unique constraint in Prisma schema

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Email validation | Custom regex | zod.string().email() | Handles edge cases, well-tested |
| Form state | useState for all fields | react-hook-form | Performance, accessibility, built-in validation |
| Database queries | Raw SQL | Prisma | Type safety, migrations, cross-database support |
| Radio buttons | Custom styled divs | @radix-ui/react-radio-group | Accessibility, keyboard navigation |
| Progress bar | Custom div | @radix-ui/react-progress | Accessibility, consistent styling |

**Key insight:** The shadcn/ui library provides pre-built components that wrap Radix UI primitives with Tailwind styling. These are accessible and customizable without reinventing common patterns.

## Common Pitfalls

### Pitfall 1: Duplicate Email Handling
**What goes wrong:** User submits same email twice, gets generic error or duplicates in database

**Why it happens:** Not checking for duplicates before insert, or not handling unique constraint error

**How to avoid:** Add unique index on email field in Prisma schema, catch P2002 error code from Prisma

**Warning signs:** Database shows duplicate entries, users report confusion

### Pitfall 2: Form State Not Persisted Between Steps
**What goes wrong:** User enters email, moves to questions, but email is lost

**Why it happens:** Not passing data between form steps or losing state on navigation

**How to avoid:** Use React state to hold email, pass as hidden field or prop to questions form

### Pitfall 3: Inline Validation Not Working
**What goes wrong:** Validation errors show only after submit, not as user types

**Why it happens:** Not using onChange handlers for real-time validation

**How to avoid:** Use react-hook-form's mode: 'onChange' or handle onChange in useState

### Pitfall 4: Progress Indicator Doesn't Update
**What goes wrong:** Progress bar stays at initial value even as user completes steps

**Why it happens:** Not updating progress state as user advances through questions

**How to avoid:** Calculate progress based on completed fields: `(completedFields / totalFields) * 100`

## Code Examples

### Prisma Schema for Leads
```prisma
// prisma/schema.prisma
// Source: https://www.prisma.io/docs/orm/prisma-schema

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

### Email Validation with Zod
```typescript
// Simple email validation
const emailSchema = z.string().email('Please enter a valid email')

// More robust validation
const robustEmailSchema = z
  .string()
  .min(1, 'Email is required')
  .email('Please enter a valid email address')
  .max(254, 'Email is too long')
```

### shadcn/ui Button with Loading State
```typescript
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'

<Button disabled={pending}>
  {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
  Submit
</Button>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| API Routes | Server Actions | Next.js 14+ | Simpler code, better type safety |
| useForm with useState | useActionState | React 19 | Built-in state management for actions |
| Custom form validation | Zod schema validation | Industry standard | Declarative, testable validation |
| Manual loading spinners | useActionState pending | React 19 | Cleaner loading state handling |

**Deprecated/outdated:**
- getStaticProps/getServerSideProps: Use Server Components instead (Next.js 13+)
- useFormState (renamed to useActionState in React 19)

## Open Questions

1. **Email validation strictness**
   - What we know: Standard email regex is required per decisions
   - What's unclear: Should we validate deliverability (MX records)?
   - Recommendation: Keep it simple - format check only per locked decision

2. **Database timing**
   - What we know: Need PostgreSQL running before Phase 0
   - What's unclear: Should we use a local dev database or cloud?
   - Recommendation: Use local PostgreSQL for development (e.g., via Docker or Supabase local)

3. **Community link destination**
   - What we know: Need to include a link in success state
   - What's unclear: What URL? Mailing list? Discord? Waitlist?
   - Recommendation: Ask user or use placeholder for now

## Sources

### Primary (HIGH confidence)
- [Next.js 16 App Router Documentation](https://nextjs.org/docs/app/building-your-application/routing) - Routing, pages, layouts
- [Next.js Server Actions](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions) - Form handling with Server Actions
- [shadcn/ui Components](https://ui.shadcn.com/docs/components/form) - Form, Input, Button, Progress, RadioGroup
- [Prisma Schema Documentation](https://www.prisma.io/docs/orm/prisma-schema) - Database schema design

### Secondary (MEDIUM confidence)
- [React Hook Form with Zod](https://www.react-hook-form.com/get-started/#quickstart) - Form validation patterns
- [Zod Documentation](https://zod.dev/) - Schema validation

## Metadata

**Confidence breakdown:**
- Standard Stack: HIGH - Next.js 16, shadcn/ui, Prisma are well-documented and stable
- Architecture: HIGH - Server Actions pattern is the recommended approach in Next.js 16
- Pitfalls: MEDIUM - Based on common patterns and documentation

**Research date:** 2026-02-22
**Valid until:** 30 days (stable patterns)
