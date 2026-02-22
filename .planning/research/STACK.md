# Stack Research

**Domain:** Resume Builder + Job Tracker SaaS
**Researched:** 2026-02-22
**Confidence:** HIGH

## Recommended Stack (Updated per user preferences)

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Vite | 6.x | Build tool | Fast dev server, optimized builds, excellent DX |
| TypeScript | 5.x | Type safety | Essential for maintainable SaaS codebases |
| React | 19.x | UI library | First-class Vite support; modern concurrent features |
| Material UI (MUI) | 6.x | UI component library | Comprehensive components; theming support; accessibility built-in |
| Styled Components | 6.x | CSS-in-JS | Works well with MUI; component-scoped styling |
| Supabase | Latest | Backend-as-a-Service | Auth, PostgreSQL database, S3-like storage (Storage), real-time |
| Prisma | 6.x | ORM | Type-safe database access to Supabase PostgreSQL |
| TanStack Query | 5.x | Server state | Best for caching/API data; automatic background refetch; replaces need for Redux |
| React Router | 7.x | Routing | Standard React routing; works well with Vite |
| React Hook Form | 7.x | Form handling | Minimal re-renders; integrates with Zod for validation |
| Zod | 3.x | Schema validation | TypeScript-first; works seamlessly with forms |
| Stripe | Latest | Payments | Industry leader for SaaS subscriptions; excellent webhooks |
| Resend | Latest | Transactional email | Developer-friendly API; excellent deliverability |
| Vercel/Netlify | Latest | Deployment | Static site hosting; edge functions; excellent DX |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @tanstack/react-table | 8.x | Data tables | For job application tracking tables with sorting/filtering |
| @tanstack/react-form | 1.x | Advanced forms | When you need more than basic React Hook Form |
| date-fns | 3.x | Date manipulation | For application deadline tracking, timestamps |
| uuid | 11.x | ID generation | For generating unique identifiers |
| @emotion/react, @emotion/styled | 11.x | CSS-in-JS runtime | Required by MUI v5+ for styled engine |
| @mui/icons-material | 6.x | Material icons | Icon library for MUI |
| @mui/x-data-grid | 7.x | Advanced tables | For kanban/grid views in application tracker |
| @mui/x-date-pickers | 7.x | Date pickers | For date selection in job capture |
| @sentry/react | 8.x | Error tracking | For production error monitoring |
| @hookform/resolvers | Latest | Zod integration | For connecting React Hook Form with Zod |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| ESLint + Prettier | Code linting/formatting | Vite ships with ESLint config |
| Vitest | Unit testing | Fast, Vite-native, excellent for React |
| Playwright | E2E testing | Cross-browser, auto-wait, best for Vite apps |
| dotenv | Environment variables | Built-in Vite support |

### Supabase Services Used

| Service | Purpose | Configuration |
|---------|---------|---------------|
| Supabase Auth | User authentication | Email/password, OAuth providers |
| Supabase Database | PostgreSQL database | Prisma connects to Supabase Postgres |
| Supabase Storage | File storage (S3-like) | For resume PDFs, profile images |

### Architecture Pattern

```
┌─────────────────────────────────────────────────────────────┐
│                    Static Frontend (Vite)                   │
│   React + MUI + Styled Components + TanStack Query         │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Supabase (Backend)                       │
│   ┌──────────┐  ┌────────────┐  ┌─────────────────────┐   │
│   │   Auth   │  │ Database   │  │     Storage         │   │
│   │          │  │ (Postgres) │  │  (S3-like file     │   │
│   │          │  │  + Prisma  │  │   storage)         │   │
│   └──────────┘  └────────────┘  └─────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Installation

```bash
# Create Vite project
npm create vite@latest resume-hub -- --template react-ts

# Install core dependencies
npm install react react-dom react-router-dom

# Install MUI and styling
npm install @mui/material @mui/icons-material @emotion/react @emotion/styled styled-components

# Install TanStack Query
npm install @tanstack/react-query

# Install form handling
npm install react-hook-form zod @hookform/resolvers

# Install Supabase client
npm install @supabase/supabase-js

# Install Prisma
npm install prisma --save-dev
npm install @prisma/client
npx prisma init

# Install date utilities
npm install date-fns uuid

# Install testing
npm install -D vitest @playwright/test

# Install error tracking
npm install @sentry/react
```

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Next.js | Overkill for static frontend; user prefers Vite | Vite |
| Redux | Excessive boilerplate | TanStack Query for server state + React Context for client state |
| Zustand | TanStack Query covers server state needs | TanStack Query |
| shadcn/ui | Requires Tailwind; user prefers MUI | Material UI |
| Tailwind CSS | User prefers MUI + Styled Components | MUI + Styled Components |
| Firebase | User prefers Supabase | Supabase |
| AWS S3 direct | Supabase Storage handles this | Supabase Storage |
| Express.js (standalone) | SPA with API routes via serverless | Supabase Edge Functions or serverless |

## Deployment

### Frontend (Static)
- Build: `npm run build` → outputs to `dist/`
- Deploy to Vercel, Netlify, or Cloudflare Pages
- Connect to Supabase for backend

### Database
- Supabase provides managed PostgreSQL
- Run migrations via Supabase CLI or Prisma migrate

### Environment Variables

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Sources

- Vite Documentation — https://vite.dev/ — Build tool
- Material UI Documentation — https://mui.com/ — UI components
- Styled Components — https://styled-components.com/ — CSS-in-JS
- Supabase Documentation — https://supabase.com/docs — Backend services
- Prisma Documentation — https://www.prisma.io/docs — ORM
- TanStack Query — https://tanstack.com/query — Server state
- React Router — https://reactrouter.com/ — Routing
- React Hook Form — https://react-hook-form.com/ — Form handling

---

*Stack research for: Resume Builder + Job Tracker SaaS*
*Researched: 2026-02-22*
*Updated: 2026-02-22 (user preferences: Vite + MUI + Styled + Supabase)*
