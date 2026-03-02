# Technology Stack

**Analysis Date:** 2026-03-01

## Languages

**Primary:**
- TypeScript 5.9.3 - Used for both client (React/Vite) and server (NestJS)
- JavaScript (ES2017/ES2021) - Compiled output target

**Secondary:**
- JSON - Configuration and data serialization

## Runtime

**Environment:**
- Node.js (latest) - Both client dev server and NestJS backend
- Browser - Client runs in modern browsers (React 19)

**Package Manager:**
- npm (via package-lock.json)
- Lockfile: Present (`package-lock.json`)

## Frameworks

**Frontend (Client):**
- React 19.2.0 - UI framework
- Vite 7.3.1 - Build tool and dev server
- Material-UI (MUI) 7.3.8 - Component library
- React Router DOM 7.13.0 - Client-side routing
- Redux Toolkit 2.11.2 - State management
- React Query (TanStack) 5.90.21 - Server state management
- @dnd-kit 10.0.0 - Drag and drop functionality
- @react-pdf/renderer 4.3.2 - PDF generation

**Backend (Server):**
- NestJS 11.1.14 - Backend framework (Node.js)
- Express.js (via NestJS platform-express) - HTTP server
- Prisma 6.19.2 - Database ORM
- Passport.js - Authentication strategies

**Testing:**
- Vitest 4.0.18 - Client testing
- Jest 30.2.0 - Server testing
- Testing Library (React) 16.3.2 - Component testing

**Build/Dev:**
- TypeScript 5.9.3 - Type checking and compilation
- ESLint 9.39.1 - Linting
- Concurrently 9.1.2 - Running client/server in parallel

## Key Dependencies

**Authentication & Security:**
- @nestjs/jwt 11.0.2 - JWT token handling
- @nestjs/passport 11.0.5 - Passport integration
- passport-jwt 4.0.1 - JWT strategy
- bcryptjs 2.4.3 - Password hashing
- helmet 8.1.0 - Security headers
- class-validator 0.14.3 - DTO validation
- class-transformer 0.5.1 - DTO transformation

**Database:**
- @prisma/client 6.19.2 - Prisma database client
- PostgreSQL - Database (external)

**Frontend Utilities:**
- @emotion/react 11.14.0 - CSS-in-JS for MUI
- @emotion/styled 11.14.1 - Styled components for MUI

## Configuration

**Environment:**
- NestJS ConfigModule - Environment variable management
- `.env` file at root - Configuration source
- Key environment variables:
  - `DATABASE_URL` - PostgreSQL connection
  - `JWT_SECRET` - JWT signing secret
  - `CORS_ORIGINS` - Allowed CORS origins
  - `PORT` - Server port (default 3001)

**Build:**
- `tsconfig.json` - TypeScript configuration (root and per-project)
- `vite.config.ts` - Vite build configuration
- `eslint.config.mjs` - ESLint configuration
- `prisma/schema.prisma` - Database schema

**Project Structure:**
- Monorepo with `client/` and `server/` directories
- Root `package.json` with scripts to run both simultaneously

## Platform Requirements

**Development:**
- Node.js (latest)
- npm
- PostgreSQL database (local or remote)
- Modern browser for frontend testing

**Production:**
- Node.js server
- PostgreSQL database
- Environment variables configuration

---

*Stack analysis: 2026-03-01*
