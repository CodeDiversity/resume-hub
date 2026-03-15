# Architecture: Resume Hub

**Last mapped:** 2026-03-15

## Stack

| Layer | Technology |
|-------|-----------|
| Language | TypeScript |
| Frontend | React 19, Vite, Redux Toolkit, Material UI 7 |
| Backend | NestJS 11 |
| Database | PostgreSQL via Prisma 6 |
| Authentication | JWT with Passport.js |
| NLP | wink-nlp (job description parsing) |
| PDF | @react-pdf/renderer + react-pdf-tailwind |
| AI | Ollama (local LLM, feature-flagged) |

## System Overview

```mermaid
graph TB
    User[User] --> Browser
    Browser --> React[React Frontend<br>Port 5173]
    React --> NestJS[NestJS API<br>Port 3000]
    NestJS --> PostgreSQL[(PostgreSQL<br>Prisma ORM)]
    NestJS --> Ollama[Ollama<br>Local LLM]
```

## Services

### Frontend (React SPA)
- **Type:** Single Page Application
- **Entry:** `client/src/main.tsx`
- **Port:** 5173 (Vite dev)
- **Key directories:**
  - `client/src/pages/` — Route handlers
  - `client/src/features/` — Feature modules (bullets, jobs, resumes, applications)
  - `client/src/components/` — Reusable UI components
  - `client/src/app/store.ts` — Redux store configuration

### Backend (NestJS API)
- **Type:** REST API Server
- **Entry:** `server/src/main.ts`
- **Port:** 3000
- **Key directories:**
  - `server/src/*/controller.ts` — HTTP endpoints
  - `server/src/*/service.ts` — Business logic
  - `server/src/*/module.ts` — DI containers
  - `server/src/prisma/` — Database access

### Database
- **Type:** PostgreSQL
- **ORM:** Prisma 6
- **Schema:** `server/prisma/schema.prisma`
- **Models:** User, Bullet, BulletTemplate, Job, Application, Resume, WorkHistory, Project, Skill, Education, Training, Interview, Lead

## Third-Party Integrations

| Provider | Category | Used In | Env Vars |
|----------|----------|---------|----------|
| Ollama | AI/LLM | Bullet rewriting, resume enhancement | `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `AI_ENABLED` |
| wink-nlp | NLP | Job description keyword extraction | Built-in (no env) |

## Data Flow

```mermaid
sequenceDiagram
    User->>React: Submit form
    React->>React: Redux action / RTK Query
    React->>NestJS: POST /api/resource
    NestJS->>NestJS: JWT validation (Guard)
    NestJS->>Prisma: Database query
    Prisma->>PostgreSQL: SQL
    PostgreSQL-->>Prisma: Result
    Prisma-->>NestJS: Data
    NestJS-->>React: JSON response
    React-->>User: UI update
```

### AI Feature Flow (when AI_ENABLED=true)
```mermaid
sequenceDiagram
    User->>React: Click "Rewrite with AI"
    React->>NestJS: POST /api/resumes/ai-rewrite
    NestJS->>Ollama: Send prompt
    Ollama-->>NestJS: AI response
    NestJS-->>React: Updated content
    React-->>User: Display result
```

## Key Patterns

- **Feature-Based Modules:** Server and client organized by business domain (bullets, jobs, resumes, applications)
- **Redux Toolkit:** Centralized state with slices + RTK Query for API calls
- **JWT Auth:** Token in localStorage, validated by NestJS Guards
- **Feature Flag:** System-wide `AI_ENABLED` toggle for graceful degradation
- **Prisma ORM:** Type-safe database access with migrations

## Environment Variables

| Variable | Purpose | Required |
|----------|---------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `JWT_SECRET` | JWT signing secret | Yes |
| `PORT` | Server port (default: 3000) | No |
| `AI_ENABLED` | Enable/disable AI features | No (default: true) |
| `OLLAMA_BASE_URL` | Ollama server URL | If AI enabled |
| `OLLAMA_MODEL` | Ollama model name | If AI enabled |

---

*Mapped by PM Assistant. Run `/pm:map --regen` to update.*
