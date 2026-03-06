# Phase 46 Context: Technical Excellence & Refactoring

## Overview
Phase 46 focus on architectural refinement to support scale. This involves modularizing large monolithic components (`ResumeBuilder`, `ResumePDF`), standardizing validation via shared Zod schemas, and cleaning up the routing/layout structure.

## Technical Decisions

### 1. ResumeBuilder Refactor (REFACT-01)
- **State Management**: Migrate the resume draft state from local `useReducer` to a new `builderSlice.ts` in Redux.
- **Component Connectivity**: Sub-components (Steps) will consume state and actions directly from Redux using `useAppSelector` and `useAppDispatch`.
- **Domain Logic**:
    - **Orchestrator Hook**: `useResumeBuilder` will handle the high-level lifecycle (initial fetching, saving, exporting).
    - **URL Sync Hook**: `useBuilderUrlSync` will handle "auto-add" and "auto-create" parameters from the URL.
    - **Merging Logic**: Complex logic like merging bullets into sections will reside within Redux reducers for consistency.

### 2. ResumePDF Modularization (REFACT-02)
- **Structure**: Break down `ResumePDF.tsx` into specialized section components (e.g., `SkillsSection.tsx`, `ExperienceSection.tsx`) located in a new `sections/` directory.
- **Styling**: Centralize styling in a `PDFTheme` object that all section components consume to ensure visual consistency.
- **Layout**: Implement a shared `PDFLayout` component to manage document metadata, header, footer, and page configuration.
- **Templates**: Stick to a "Modular Static" approach for now, focusing on a clean decomposition of the existing design.

### 3. Shared Zod Validation (REFACT-03 & REFACT-04)
- **Location**: Create a root-level `/shared` directory for Zod schemas to be imported by both `client/` and `server/`.
- **Server Integration**: Use `zod-nestjs` to generate DTOs and validation pipes from the shared schemas, replacing or augmenting `class-validator`.
- **Client Integration**: Adopt a "Schema-first" approach where TypeScript types are inferred from Zod schemas and used across services and forms.
- **Error Handling**: Implement a "Code-to-Message Map" that translates HTTP and custom API error codes into user-friendly messages.

### 4. Layout & Routing Architecture (REFACT-05)
- **Routing**: Refactor `App.tsx` to use `react-router` nested routes with `<Outlet />`. Define routes in a centralized `routes.tsx` registry.
- **Layouts**: Create dedicated `MainLayout` (authenticated) and `PublicLayout` components.
- **Feedback**: Continue using the "Global Redux State" for snackbar/toast feedback across the application.
- **Error Boundaries**: Maintain a "Global Boundary" at the root level for catastrophic failures, while ensuring the new layout handles typical app states gracefully.

## Code Context

### Key Files for Refactor
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` (Monolith to be split)
- `client/src/features/resumes/components/ResumePDF.tsx` (To be modularized)
- `client/src/App.tsx` (To be cleaned up)
- `server/src/resumes/resumes.dto.ts` (To be replaced with shared Zod)

### New Directories to Create
- `shared/` (Root level)
- `client/src/features/resumes/components/resume-pdf/sections/`
- `client/src/features/resumes/redux/` (For `builderSlice.ts`)
