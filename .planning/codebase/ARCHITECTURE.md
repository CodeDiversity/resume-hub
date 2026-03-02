# Architecture

**Analysis Date:** 2026-03-01

## Pattern Overview

**Overall:** Modular Monolith with Client-Server Architecture

**Key Characteristics:**
- Server: NestJS REST API with Prisma ORM and PostgreSQL
- Client: React SPA with Redux Toolkit (RTK) and React Query
- Authentication: JWT-based with Passport.js on server, localStorage on client
- Communication: HTTP REST API between client and server

## Layers

### Server Layers

**Controllers:**
- Purpose: Handle HTTP requests, validation, and response formatting
- Location: `server/src/*/.controller.ts`
- Depends on: Services
- Used by: Routing layer (NestJS)

**Services:**
- Purpose: Business logic, data transformation, and orchestration
- Location: `server/src/*/service.ts`
- Depends on: PrismaService for database access
- Used by: Controllers

**Data Access (Prisma):**
- Purpose: Database queries and schema management
- Location: `server/src/prisma/prisma.service.ts`
- Contains: PrismaClient instance with connection management
- Depends on: PostgreSQL database

**DTOs (Data Transfer Objects):**
- Purpose: Request validation and type safety
- Location: `server/src/*/dto/*.dto.ts`
- Uses: class-validator for validation decorators

**Modules:**
- Purpose: Dependency injection containers and feature organization
- Location: `server/src/*/module.ts`
- Contains: Import/exports, providers, controllers

### Client Layers

**Pages:**
- Purpose: Route handlers, layout composition
- Location: `client/src/pages/*.tsx`, `client/src/App.tsx`
- Depends on: Components, features
- Used by: React Router

**Feature Modules (Redux Slices + RTK Query APIs):**
- Purpose: State management and API communication
- Location: `client/src/features/*/`
- Contains: Slice (state), API (endpoints), Components
- Uses: Redux Toolkit createSlice and createApi

**Components:**
- Purpose: Reusable UI elements
- Location: `client/src/components/*/`, `client/src/features/*/components/`
- Depends on: MUI components, hooks

**Services:**
- Purpose: Non-RTK API calls, utilities
- Location: `client/src/services/*.ts`
- Examples: `client/src/services/api.ts`, `client/src/services/parser.ts`

**Store:**
- Purpose: Global state management configuration
- Location: `client/src/app/store.ts`
- Contains: Reducers, middleware, RTK Query setup

## Data Flow

**Authenticated Request Flow:**

1. Client: User action triggers RTK Query hook (e.g., `useGetBulletsQuery`)
2. Client: `bulletsApi` prepares headers with JWT from localStorage
3. Server: Controller receives request, extracts JWT via Guard
4. Server: Guard validates token and attaches user to request
5. Server: Service executes business logic using Prisma
6. Server: Prisma queries PostgreSQL database
7. Response flows back through layers to client

**Public Request Flow:**

1. Client: Form submission calls service function
2. Client: Service uses fetch API to POST to endpoint
3. Server: Controller receives request, validates DTO
4. Server: Service processes and returns response

## Key Abstractions

**Feature-Based Modules (Server):**
- Purpose: Organize code by business domain
- Examples: `server/src/bullets/`, `server/src/jobs/`, `server/src/resumes/`
- Pattern: Each module has controller, service, module, and dto files

**Feature-Based State (Client):**
- Purpose: Colocate state and API logic with UI
- Examples: `client/src/features/bullets/`, `client/src/features/jobs/`
- Pattern: Each feature has slice, API, components, and pages

**Bullet-Job Association (JBA):**
- Purpose: Link bullets to work history entries
- Examples: `client/src/features/bullets/bulletsApi.ts`, `server/src/work-history/`
- Pattern: Many-to-many relationship with linking endpoints

## Entry Points

**Server Entry:**
- Location: `server/src/main.ts`
- Triggers: `npm run start:dev` or `node dist/main.js`
- Responsibilities: App bootstrap, middleware setup, CORS, global pipes/filters, port listening

**Client Entry:**
- Location: `client/src/main.tsx`
- Triggers: `npm run dev` (Vite dev server) or page load in production
- Responsibilities: React root creation, provider setup (Redux, Query, Router, Theme)

## Error Handling

**Strategy:** Global filter + DTO validation

**Patterns:**
- Server uses `AllExceptionsFilter` at `server/src/common/all-exceptions.filter.ts` for centralized error handling
- DTO validation with class-validator via global ValidationPipe (whitelist mode)
- Client uses ErrorBoundary at `client/src/components/common/ErrorBoundary.tsx`
- RTK Query provides automatic error handling in hooks

## Cross-Cutting Concerns

**Logging:**
- Server: NestJS built-in logger + custom LoggingInterceptor at `server/src/common/logging.interceptor.ts`
- Client: Browser console (development only)

**Validation:**
- Server: class-validator with class-transformer (DTOs)
- Client: Form validation via React Hook Form patterns (implied by forms)

**Authentication:**
- Server: JWT strategy at `server/src/auth/strategies/jwt.strategy.ts`, JwtAuthGuard at `server/src/auth/guards/jwt-auth.guard.ts`
- Client: ProtectedRoute component at `client/src/features/auth/components/ProtectedRoute.tsx`, token stored in localStorage

**Rate Limiting:**
- Server: NestJS ThrottlerModule configured in `server/src/app.module.ts` (60 requests per 60 seconds)

**Security:**
- Server: helmet.js for HTTP headers, CORS configured with environment-based origins, compression middleware

---

*Architecture analysis: 2026-03-01*
