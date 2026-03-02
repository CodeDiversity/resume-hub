# Coding Conventions

**Analysis Date:** 2026-03-01

## Naming Patterns

**Files:**
- PascalCase for components: `JobCard.tsx`, `ResumeBuilder.tsx`, `JDParser.tsx`
- PascalCase for services: `auth.ts`, `jobs.ts`, `parser.ts`
- camelCase for utilities: `keywordMatcher.ts.ts`
- camel`, `dateFormatterCase for hooks: `useJDParser.ts`, `useOnboarding.ts`
- Feature-based directories in `features/` folder with corresponding API and slice files

**Functions:**
- camelCase for all functions: `setUser`, `loginSuccess`, `getToken`
- Action creators from Redux Toolkit use the exact pattern: `setUser`, `loginSuccess`, `logout`

**Variables:**
- camelCase: `storedUser`, `token`, `authData`, `mockUser`
- Type annotations with explicit types for interfaces: `const user: AuthUser`

**Types:**
- PascalCase for interfaces and types: `AuthUser`, `AuthResponse`, `LoginData`, `JobsState`
- Generic type parameters use single uppercase letters: `<T>`, `<K, V>`

## Code Style

**Formatting:**
- ESLint with TypeScript ESLint and React plugins
- React Refresh plugin for Vite
- 2-space indentation (TypeScript default)
- Single quotes for strings

**Linting:**
- Client: `eslint.config.js` with `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`
- Server: Jest for testing, no explicit ESLint config visible

**Key Settings:**
- ECMAScript 2020
- Browser globals available in client code
- React hooks rules enforced

## Import Organization

**Order:**
1. React/Vite built-in imports: `import { createSlice } from '@reduxjs/toolkit'`
2. External libraries: `import { JwtService } from '@nestjs/jwt'`
3. Internal modules: `import { PrismaService } from '../prisma/prisma.service'`
4. Relative imports: `import type { AuthUser } from '../../services/auth'`

**Path Aliases:**
- Server uses `src/` path mapping in Jest config: `'^src/(.*)$': '<rootDir>/$1'`
- Client uses relative paths for feature modules

## Error Handling

**Server (NestJS):**
- Global exception filter: `AllExceptionsFilter` in `/server/src/common/all-exceptions.filter.ts`
- Catches all exceptions (`@Catch()`) and returns structured JSON responses
- HttpException handling with user-friendly messages
- Validation errors from class-validator properly extracted
- Logger used for server-side error tracking: `this.logger.error()`, `this.logger.warn()`
- Generic Error type caught and logged with stack trace for 5xx errors

**Client:**
- Error states managed in Redux slices: `error: string | null`
- Error messages displayed in UI components
- Error boundary component: `ErrorBoundary.tsx`

## Logging

**Framework:** NestJS Logger (server), console (client)

**Server Patterns:**
- Logger instance per service: `private readonly logger = new Logger(ServiceName.name);`
- Log levels: `this.logger.log()`, `this.logger.warn()`, `this.logger.error()`
- Context includes method, URL, status code

**Client:**
- No explicit logging framework
- Debug info handled via React Query devtools

## Comments

**When to Comment:**
- TODO comments for future work
- Explain complex logic (e.g., class-validator format handling)
- Explain workarounds: `// Invalid stored user`

**JSDoc/TSDoc:**
- Not extensively used in codebase
- Type annotations preferred over comments for types

## Function Design

**Size:**
- Small, focused functions
- Redux slices use single-purpose reducers

**Parameters:**
- Typed interfaces for complex objects: `login(data: LoginData)`
- PayloadAction wrapper for Redux actions: `PayloadAction<AuthUser | null>`

**Return Values:**
- Explicit return types for functions where helpful
- Async functions return Promises

## Module Design

**Exports:**
- Named exports preferred: `export const setUser = ...`
- Default exports for React components: `export default JDParser`
- Re-export from slices: `export const { setUser, setToken } = authSlice.actions`

**Barrel Files:**
- Index files in feature folders for clean imports
- API and slice co-located with feature

---

*Convention analysis: 2026-03-01*
