# Phase 46: Technical Excellence & Refactoring - Research

**Researched:** 2026-03-05
**Domain:** Frontend Architecture, Shared Validation, PDF Generation
**Confidence:** HIGH

## Summary
Phase 46 is a foundational refactor aimed at modularizing the core resume building and rendering logic while standardizing the data contract between client and server. The current monoliths (`ResumeBuilderWorkflow` and `ResumePDF`) will be decomposed into specialized, maintainable units. Validation will be unified using shared Zod schemas and `nestjs-zod`.

**Primary recommendation:** Use `nestjs-zod` for the "Data Triangle" (Validation, Types, Swagger) and migrate builder state to Redux Toolkit to eliminate prop-drilling.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **State Management**: Migrate the resume draft state from local `useReducer` to a new `builderSlice.ts` in Redux.
- **Component Connectivity**: Sub-components (Steps) will consume state and actions directly from Redux using `useAppSelector` and `useAppDispatch`.
- **ResumePDF Modularization**: Break down `ResumePDF.tsx` into specialized section components located in a new `sections/` directory.
- **Shared Zod Validation**: Create a root-level `/shared` directory for Zod schemas to be imported by both `client/` and `server/`.
- **Routing**: Refactor `App.tsx` to use `react-router` nested routes with `<Outlet />`.

### Claude's Discretion
- **Orchestrator Hook**: `useResumeBuilder` for high-level lifecycle.
- **URL Sync Hook**: `useBuilderUrlSync` for "auto-add" and "auto-create" params.
- **PDF Styling**: Centralize styling in a `PDFTheme` object.
- **Error Handling**: Implement a "Code-to-Message Map" for API errors.

### Deferred Ideas (OUT OF SCOPE)
- **SHARE-05**: Custom Slugs (e.g., `/r/jdoe-senior-eng`) - *Deferred to v3.1*
- **SHARE-06**: View Analytics (tracking visitor stats) - *Deferred to v3.1*
- **SHARE-07**: Password-protected links - *Deferred to v3.2*
- **INTEL-05**: LLM-based Contextual Verification - *Out of scope due to cost/latency*
- **REFACT-06**: Automated Visual Regression for PDF - *Deferred to v3.1*
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| REFACT-01 | ResumeBuilder Refactor | Redux Toolkit migration and custom hooks identified as standard for complex state. |
| REFACT-02 | ResumePDF Refactor | Modular component pattern for `react-pdf` avoids 500+ line files. |
| REFACT-03 | Shared Zod Schemas | Monorepo structure and `nestjs-zod` integration researched for NestJS/Vite sync. |
| REFACT-04 | Centralized Error Handling | Global interceptors and Redux snackbar integration identified as best practice. |
| REFACT-05 | Routing & Layout Cleanup | React Router 6 nested routes and `<Outlet>` pattern for DRY layouts. |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Redux Toolkit | ^2.0.0 | State Management | Industry standard for complex, multi-step workflow state. |
| Zod | ^3.23.0 | Schema Validation | Type-safe, composable, and supports inference. |
| nestjs-zod | ^3.0.0 | NestJS Integration | Best-in-class for Zod-to-DTO and Swagger generation (SOTA 2024). |
| react-pdf | ^7.0.0 | PDF Generation | Declarative PDF building with React components. |
| React Router | ^6.20.0 | Routing | Nested routes and layouts using `Outlet`. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @hookform/resolvers | ^3.0.0 | Form Validation | Connecting Zod schemas to React Hook Form. |

## Architecture Patterns

### Recommended Project Structure
```
/
├── shared/             # New shared Zod schemas
│   ├── src/
│   │   ├── index.ts
│   │   └── resumes.schema.ts
│   └── package.json
├── client/
│   └── src/
│       ├── features/
│       │   └── resumes/
│       │       ├── components/
│       │       │   └── resume-pdf/
│       │       │       ├── sections/ # Modular PDF pieces
│       │       │       └── PDFTheme.ts
│       │       └── redux/
│       │           └── builderSlice.ts
├── server/
│   └── src/
│       └── shared/     # Link or copy from root /shared
```

### Pattern 1: The "Data Triangle" (Shared Zod)
**What:** Define Zod schema once, infer TS types, and generate NestJS DTOs.
**Example:**
```typescript
// shared/resumes.schema.ts
export const CreateResumeSchema = z.object({ name: z.string().min(1) });
export type CreateResumeInput = z.infer<typeof CreateResumeSchema>;

// server/src/resumes/dto/create-resume.dto.ts
import { createZodDto } from 'nestjs-zod';
import { CreateResumeSchema } from '@shared/resumes.schema';
export class CreateResumeDto extends createZodDto(CreateResumeSchema) {}
```

### Pattern 2: Modular React-PDF Sections
**What:** Avoid one giant file by passing document state to specialized section components.
**Example:**
```typescript
const ExperienceSection = ({ items }) => (
  <View style={PDFStyles.section}>
    <Text style={PDFTheme.sectionTitle}>Experience</Text>
    {items.map(item => <WorkItem key={item.id} data={item} />)}
  </View>
);
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| DTO Validation | Custom class-validator logic | `nestjs-zod` pipes | Automates sync between Zod and NestJS. |
| PDF Layout | Manual coordinate calc | `react-pdf` Flexbox | Handles paging and layout automatically. |
| Route Guards | Custom conditional logic | `ProtectedRoute` + `Outlet` | Standardizes auth checks in the router. |

## Common Pitfalls

### Pitfall 1: Shared Package Resolution
**What goes wrong:** NestJS or Vite failing to find the `/shared` folder.
**Prevention:** Use `tsconfig` paths and ensure both `client` and `server` include the shared path in their `compilerOptions`.

### Pitfall 2: PDF Style Duplication
**What goes wrong:** Inconsistent margins or font sizes across PDF sections.
**Prevention:** Use a centralized `PDFTheme.ts` for all Stylesheet values.

## Validation Architecture (Nyquist)

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest (Client) / Jest (Server) |
| Config file | `client/vitest.config.ts`, `server/jest.config.js` |
| Quick run command | `npm run test:ci` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command |
|--------|----------|-----------|-------------------|
| REFACT-01 | Builder state transitions | Unit (Redux) | `vitest run builderSlice.test.ts` |
| REFACT-03 | Shared validation logic | Unit | `vitest run shared/` |
| REFACT-05 | Layout rendering | Smoke | `playwright test` |

## Sources
- Official NestJS-Zod Docs (High)
- React Router v6 Nested Routes Guide (High)
- React-PDF Sectioning Patterns (Medium)
