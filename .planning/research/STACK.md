# Stack Research

**Domain:** Resume Builder + Job Tracker SaaS
**Researched:** 2025-02-22
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Next.js | 16.x (latest) | Full-stack React framework | Industry standard for SaaS; App Router provides server components, built-in routing, API routes, and excellent SEO. Vercel-optimized deployment. |
| React | 19.x (canary with Next.js) | UI library | First-class support in Next.js; Server Components reduce client bundle size |
| TypeScript | 5.x | Type safety | Native Next.js support; essential for maintainable SaaS codebases |
| PostgreSQL | 16+ | Primary database | Best for relational SaaS data (users, resumes, applications); ACID compliance, JSON support for flexible schemas |
| Prisma | 7.x | ORM | Type-safe database access; works with PostgreSQL, MySQL, SQLite; excellent DX |
| Tailwind CSS | 4.x | Styling | Zero-runtime overhead; utility-first; excellent dark mode; v4 uses CSS-based config |
| shadcn/ui | Latest | UI components | Built on Radix UI primitives; fully customizable; copy-paste not npm dependency; excellent accessibility |
| NextAuth.js | 5.x | Authentication | Purpose-built for Next.js; supports OAuth, email, password; database flexibility |
| Zod | 3.x | Schema validation | TypeScript-first; works seamlessly with forms and API validation |
| React Hook Form | 6.x | Form handling | Minimal re-renders; integrates with Zod for validation |
| Zustand | 5.x | Client state | Minimal boilerplate; TypeScript support; simpler than Redux |
| TanStack Query | 5.x | Server state | Best for caching/API data; automatic background refetch |
| Stripe | Latest | Payments | Industry leader for SaaS subscriptions; excellent webhooks |
| Resend | Latest | Transactional email | Developer-friendly API; excellent deliverability; React Email integration |
| AWS S3 | Latest | File storage | 11-nines durability; multiple storage classes; scalable |
| Vercel | Latest | Deployment | Native Next.js support; preview deployments; edge functions; excellent DX |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @tanstack/react-table | 8.x | Data tables | For job application tracking tables with sorting/filtering |
| @tanstack/react-form | 1.x | Advanced forms | When you need more than basic React Hook Form |
| date-fns | 3.x | Date manipulation | For application deadline tracking, timestamps |
| uuid | 10.x | ID generation | For generating unique identifiers |
| @react-email/components | 1.x | Email templates | For building beautiful transactional emails with Resend |
| @sentry/nextjs | 8.x | Error tracking | For production error monitoring |
| clsx | Latest | ClassName utility | For conditional Tailwind classes |
| tailwind-merge | Latest | Tailwind merge | For merging Tailwind classes without conflicts |
| @tiptap/react | 2.x | Rich text editor | For bullet point/description editing in resumes |
| @hookform/resolvers | Latest | Zod integration | For connecting React Hook Form with Zod |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| ESLint + Prettier | Code linting/formatting | Next.js ships with ESLint config |
| Vitest | Unit testing | Fast, Vite-native, excellent for React |
| Playwright | E2E testing | Cross-browser, auto-wait, best for Next.js |
| Biome | Linting/formatting | Faster alternative to ESLint+Prettier |
| dotenv | Environment variables | Built-in Next.js support |

## Installation

```bash
# Core framework
npm create next-app@latest resume-hub --typescript --tailwind --eslint

# Database & ORM
npm install prisma --save-dev
npm install @prisma/client
npx prisma init

# Authentication
npm install next-auth@beta @auth/prisma-adapter

# UI & Styling
npm install tailwindcss @tailwindcss/vite
npx shadcn@latest init
npx shadcn@latest add button card input dialog tabs table form toast

# Form handling
npm install react-hook-form zod @hookform/resolvers

# State management
npm install zustand @tanstack/react-query

# Rich text editing
npm install @tiptap/react @tiptap/starter-kit

# Payments & Email
npm install stripe @resend/react-email

# Utilities
npm install date-fns uuid clsx tailwind-merge

# Testing
npm install -D vitest @playwright/test
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Next.js | Remix | If you prefer Remix's data loading patterns; less mature ecosystem |
| PostgreSQL | MongoDB | If you have highly unstructured/variable data; need rapid prototyping |
| Prisma | Drizzle ORM | If you prefer SQL-like syntax; smaller bundle size needed |
| Tailwind CSS | CSS Modules | If team is anti-utility-class; smaller initial learning curve |
| shadcn/ui | Radix UI + custom | If you want npm dependency; need simpler theming |
| Zustand | Jotai | If you prefer atomic state; need derived atoms |
| Stripe | Paddle | If you need global tax compliance handled |
| Resend | SendGrid | If you need more enterprise features |
| Vercel | Railway/Render | If you need more infrastructure control; lower costs at scale |
| Playwright | Cypress | If team knows Cypress; simpler API needed (but less reliable) |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Create React App | Deprecated; no longer maintained | Next.js or Vite |
| Redux | Excessive boilerplate for most SaaS apps | Zustand or Context API |
| MongoDB (for this domain) | Resume data is highly relational; PostgreSQL handles queries better | PostgreSQL |
| Material UI (MUI) | Heavy bundle; difficult to customize; dated look | shadcn/ui |
| SASS/SCSS | Additional preprocessing; Tailwind handles everything | Tailwind CSS |
| styled-components | Runtime overhead; not SSR-friendly by default | Tailwind CSS |
| Express.js (standalone) | Next.js API routes handle same use cases | Next.js API Routes |
| Firebase/Firestore | Vendor lock-in; limited querying for complex SaaS | PostgreSQL + Prisma |
| MySQL | Less JSON support; fewer modern features than PostgreSQL | PostgreSQL |
| Webpack | Outdated; Next.js uses Turbopack in dev | Next.js defaults (Turbopack) |

## Stack Patterns by Variant

**If building MVP quickly:**
- Use Vercel + Neon (serverless PostgreSQL)
- Use shadcn/ui for all components
- Skip TanStack Query, use Server Actions with `useActionState`

**If data-driven features (analytics, metrics):**
- Add PostgreSQL with pgvector for embeddings
- Use Prisma with raw queries for analytics
- Consider separate analytics database

**If enterprise/team features needed:**
- Add RBAC with NextAuth session callbacks
- Use workspace-based multi-tenancy
- Add audit logging with Prisma

**If AI features planned:**
- Use Vercel AI SDK
- Add vector database (pgvector) for resume matching
- Use OpenAI or Anthropic APIs

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| Next.js 16 | React 19 (canary) | App Router; do not mix with React 18 if using Server Actions |
| Prisma 7 | PostgreSQL 16+ | Ensure database supports your Prisma version features |
| NextAuth 5 | Next.js 14+ | Beta requires App Router |
| Tailwind 4 | Vite 5+ | Uses new CSS-based configuration |
| shadcn/ui | Next.js 14+ | Requires Tailwind 3.4+ or 4.x |
| React Hook Form 7 | React 18+ | Works with React 19 |
| TanStack Query 5 | React 18+ | QueryClient v5 |
| Zustand 5 | React 18+ | Works with React 19 |

## Sources

- Next.js Official Docs (v16) — https://nextjs.org/docs — Core framework, App Router, Server Actions
- Prisma Documentation — https://www.prisma.io/docs — ORM, database best practices
- Tailwind CSS v4 Docs — https://tailwindcss.com/docs — Styling configuration
- shadcn/ui Documentation — https://ui.shadcn.com/ — Component library
- NextAuth.js Documentation — https://next-auth.js.org/ — Authentication
- React Hook Form — https://react-hook-form.com/ — Form handling
- Stripe Billing Documentation — https://docs.stripe.com/billing/subscriptions — Payments
- Resend Documentation — https://resend.com/docs — Email API
- Vercel Documentation — https://vercel.com/docs — Deployment platform
- AWS S3 — https://aws.amazon.com/s3/ — Object storage
- Playwright — https://playwright.dev/ — E2E testing
- PostgreSQL 18 Documentation — https://www.postgresql.org/docs/ — Database

---

*Stack research for: Resume Builder + Job Tracker SaaS*
*Researched: 2025-02-22*
