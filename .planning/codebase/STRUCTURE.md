# Codebase Structure

**Analysis Date:** 2026-03-01

## Directory Layout

```
resume-hub/
├── client/                    # React frontend application
│   ├── src/
│   │   ├── app/               # Redux store configuration
│   │   ├── components/        # Shared UI components
│   │   ├── features/          # Feature modules (state + UI)
│   │   ├── hooks/             # Custom React hooks
│   │   ├── pages/             # Route page components
│   │   ├── services/          # API services, utilities
│   │   ├── utils/             # Utility functions
│   │   ├── App.tsx            # Main app component
│   │   └── main.tsx           # React entry point
│   ├── public/                # Static assets
│   ├── dist/                  # Build output
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── vitest.config.ts
├── server/                    # NestJS backend application
│   ├── src/
│   │   ├── auth/              # Authentication module
│   │   ├── bullets/           # Bullet management module
│   │   ├── jobs/              # Job tracking module
│   │   ├── resumes/           # Resume building module
│   │   ├── applications/      # Application tracking module
│   │   ├── work-history/      # Work history module
│   │   ├── projects/          # Projects module
│   │   ├── skills/            # Skills management module
│   │   ├── education/         # Education module
│   │   ├── training/         # Training/certifications module
│   │   ├── parser/            # JD parsing module
│   │   ├── leads/             # Lead capture module
│   │   ├── health/            # Health check module
│   │   ├── prisma/            # Prisma service module
│   │   ├── common/            # Shared utilities, filters, interceptors
│   │   ├── app.module.ts      # Root module
│   │   └── main.ts            # NestJS entry point
│   ├── prisma/
│   │   └── schema.prisma      # Database schema
│   ├── dist/                  # Build output
│   ├── package.json
│   ├── tsconfig.json
│   └── nest-cli.json
├── .env                       # Root environment (referenced by both)
├── package.json               # Root package.json (workspace config)
├── tsconfig.json              # Root TypeScript config
├── eslint.config.mjs          # ESLint configuration
└── README.md                  # Project documentation
```

## Directory Purposes

### Server Directories

**Server Feature Modules:**
- Purpose: Each module is a self-contained feature with controller, service, DTOs
- Contains: `*.controller.ts`, `*.service.ts`, `*.module.ts`, `dto/*.dto.ts`
- Key modules: `auth/`, `bullets/`, `jobs/`, `resumes/`, `applications/`, `work-history/`, `projects/`, `skills/`, `education/`, `training/`, `parser/`, `leads/`, `health/`

**`server/src/prisma/`:**
- Purpose: Database connection management
- Files: `prisma.service.ts`, `prisma.module.ts`

**`server/src/common/`:**
- Purpose: Cross-cutting concerns
- Files: `all-exceptions.filter.ts`, `correlation-id.middleware.ts`, `logging.interceptor.ts`, `pagination.dto.ts`

### Client Directories

**`client/src/features/`:**
- Purpose: Feature-based organization with colocation of state and UI
- Contains: `{feature}/` directories with slice, API, components, and pages
- Key features: `auth/`, `bullets/`, `jobs/`, `resumes/`, `applications/`, `ui/`

**`client/src/components/`:**
- Purpose: Shared, reusable components
- Subdirs: `common/`, `forms/`, `navigation/`, `onboarding/`, `parser/`, `resume/`

**`client/src/pages/`:**
- Purpose: Route-level page components
- Files: `Dashboard.tsx`, `JobsPage.tsx`, `BulletLibraryPage.tsx`, `BuildResumePage.tsx`, etc.

**`client/src/services/`:**
- Purpose: API clients and service functions
- Files: `api.ts`, `auth.ts`, `bullets.ts`, `jobs.ts`, `resumes.ts`, `parser.ts`, etc.

**`client/src/hooks/`:**
- Purpose: Custom React hooks
- Files: `useJDParser.ts`, `useOnboarding.ts`, `hooks.ts` (typed hooks)

**`client/src/utils/`:**
- Purpose: Pure utility functions
- Files: `dateFormatter.ts`, `keywordMatcher.ts`

## Key File Locations

**Entry Points:**
- `server/src/main.ts` - NestJS bootstrap
- `client/src/main.tsx` - React application bootstrap
- `client/src/App.tsx` - Router configuration and layout

**Configuration:**
- `server/src/app.module.ts` - Root module with all feature imports
- `client/src/app/store.ts` - Redux store configuration
- `server/prisma/schema.prisma` - Database schema definition

**Core Logic:**
- `server/src/*/service.ts` - Business logic in each feature module
- `client/src/features/*/slice.ts` - Redux slice reducers
- `client/src/features/*/Api.ts` - RTK Query API definitions

**Testing:**
- Server: `server/src/*/__tests__/*.spec.ts`
- Client: `client/src/features/*/components/__tests__/*.test.tsx`
- Client services: `client/src/services/__tests__/*.test.ts`

## Naming Conventions

**Files:**
- Feature modules: kebab-case (e.g., `bullet-library.tsx`)
- Components: PascalCase (e.g., `BulletCard.tsx`, `ApplicationForm.tsx`)
- Services/Utilities: kebab-case (e.g., `api.ts`, `keyword-matcher.ts`)
- Tests: `.test.ts` or `.spec.ts` suffix, same name as file tested
- DTOs: kebab-case with `.dto.ts` suffix

**Directories:**
- Features: kebab-case (e.g., `work-history/`, `bullet-library/`)
- Components folders: plural (e.g., `components/`, `features/bullets/components/`)
- Page directories: kebab-case matching route (e.g., `pages/BulletLibraryPage.tsx`)

**TypeScript:**
- Interfaces/Types: PascalCase (e.g., `Bullet`, `CreateBulletDto`)
- Enums: PascalCase with UPPER_SCREAMING_CASE values

## Where to Add New Code

**New Feature (Server):**
1. Create module directory: `server/src/new-feature/`
2. Add `new-feature.module.ts`, `new-feature.service.ts`, `new-feature.controller.ts`
3. Add DTOs in `dto/` subdirectory
4. Import module in `server/src/app.module.ts`

**New Feature (Client):**
1. Create feature directory: `client/src/features/new-feature/`
2. Add Redux slice: `new-featureSlice.ts`
3. Add RTK Query API: `new-featureApi.ts`
4. Add components in `components/` subdirectory
5. Add page component in `client/src/pages/`
6. Add route in `client/src/App.tsx`
7. Register slice in `client/src/app/store.ts`

**New Component:**
- Shared: `client/src/components/{category}/`
- Feature-specific: `client/src/features/{feature}/components/`

**New Service/Utility:**
- API service: `client/src/services/`
- Utility: `client/src/utils/`

**New Database Model:**
1. Add model to `server/prisma/schema.prisma`
2. Run `npx prisma generate`
3. Run `npx prisma db push` (or migrate)
4. Add service methods in appropriate module

## Special Directories

**`.planning/`:**
- Purpose: GSD planning documents (milestones, phases, research)
- Generated: Yes (by GSD commands)
- Committed: Yes

**`client/dist/`, `server/dist/`:**
- Purpose: Compiled production builds
- Generated: Yes (build commands)
- Committed: No (in .gitignore)

**`node_modules/`:**
- Purpose: Installed dependencies
- Generated: Yes (npm install)
- Committed: No

---

*Structure analysis: 2026-03-01*
