# External Integrations

**Analysis Date:** 2026-03-01

## APIs & External Services

**Not Applicable:** No external API integrations detected. The application is a self-contained full-stack application.

## Data Storage

**Databases:**
- PostgreSQL
  - Connection: `DATABASE_URL` environment variable
  - ORM: Prisma 6.19.2
  - Schema: Defined in `server/prisma/schema.prisma`
  - Models: User, Job, Application, Resume, Bullet, WorkHistory, Project, Skill, Education, Training, Lead, BulletTemplate, BulletTag

**File Storage:**
- Local filesystem only - No external file storage service

**Caching:**
- None - No caching layer currently implemented

## Authentication & Identity

**Auth Provider:**
- Custom JWT-based authentication
  - Implementation: `@nestjs/jwt` with Passport.js
  - Strategy: JWT Bearer tokens
  - Secret: `JWT_SECRET` environment variable
  - Password hashing: bcryptjs
  - Files:
    - `server/src/auth/auth.module.ts`
    - `server/src/auth/auth.service.ts`
    - `server/src/auth/auth.controller.ts`
    - `server/src/auth/strategies/jwt.strategy.ts`
    - `server/src/auth/guards/jwt-auth.guard.ts`

## Monitoring & Observability

**Error Tracking:**
- None - No external error tracking service integrated

**Logs:**
- NestJS built-in logger - Console-based logging
- Configurable log levels in `server/src/main.ts`:
  ```typescript
  logger: ['log', 'error', 'warn', 'debug', 'verbose']
  ```

## CI/CD & Deployment

**Hosting:**
- Self-hosted (not deployed to cloud platform)

**CI Pipeline:**
- None detected - No GitHub Actions, CI/CD workflows, or deployment configurations

## Environment Configuration

**Required env vars:**
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret key for JWT token signing
- `PORT` - Server port (optional, defaults to 3001)
- `CORS_ORIGINS` - Comma-separated list of allowed origins (optional)

**Secrets location:**
- `.env` file at project root

## Webhooks & Callbacks

**Incoming:**
- None - No webhook endpoints

**Outgoing:**
- None - No outgoing webhooks or callbacks

---

*Integration audit: 2026-03-01*
