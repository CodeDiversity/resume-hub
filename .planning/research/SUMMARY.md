# Project Research Summary

**Project:** Resume Hub v3.12
**Domain:** Form Validation (Zod + React Hook Form Integration)
**Researched:** 2026-03-15
**Confidence:** HIGH

## Executive Summary

Resume Hub v3.12 focuses on implementing unified Zod-based form validation across the client and server. The project already has the infrastructure in place: the `@resume-hub/shared` package contains Zod schemas used for API types, and the server has `nestjs-zod` installed but unused. The core work involves migrating server DTOs from class-validator to shared Zod schemas and adding Zod-based validation to client forms using React Hook Form.

The recommended approach leverages the existing shared package architecture to eliminate validation drift between client and server. By using the same Zod schemas in both layers, the system achieves defense-in-depth validation while maintaining a single source of truth. Key risks include aggressive real-time validation causing poor UX and schema drift between layers - both addressable through the phased implementation approach outlined below.

## Key Findings

### Recommended Stack

Research confirms the existing technology choices and provides specific version recommendations for v3.12 implementation.

**Core technologies:**
- **Zod 4.3.6** - Schema validation for forms. Already present in shared package; Zod 4 offers improved inference and performance.
- **React Hook Form 7.71.2** - Form state management. Industry standard with uncontrolled inputs for better performance.
- **@hookform/resolvers 5.2.2** - Zod integration. Official bridge enabling type-safe form validation without duplicating logic.

**Supporting libraries:**
- MUI TextField components (already installed) - Wrapped with Controller from react-hook-form
- Existing RTK Query mutations - Pass form data to existing mutation hooks

### Expected Features

**Must have (table stakes):**
- Required field validation - Prevents empty submissions via Zod `.min(1)` or `.optional()`
- Email/URL/date format validation - Standard expectations, Zod built-ins
- Inline error display - MUI error prop + helperText for immediate feedback
- Form-level submit validation - Blocks invalid submission, shows all errors

**Should have (competitive):**
- Debounced real-time validation (300-500ms) - Modern UX without flashing errors
- Field-specific validation messages - More helpful than generic errors
- Cross-field validation - Date ranges, conditional requirements via Zod `.refine()`

**Defer (v2+):**
- Green checkmark visual indicators - Polish feature
- Auto-save with validation - Complex UX requirements

### Architecture Approach

The existing architecture already has the foundation: shared Zod schemas in `@resume-hub/shared` are used by the client for type inference, and the server has nestjs-zod installed. The gap is that client forms use manual validation and server uses class-validator DTOs instead of the shared schemas.

**Major components:**
1. **Shared Zod Schemas** (`@resume-hub/shared/forms/`) - Single source of truth for validation rules, imported by both client and server
2. **React Hook Form Integration** - Zod schemas connected to forms via zodResolver, MUI components wrapped with Controller
3. **Server Validation Middleware** - nestjs-zod transforms and validates request bodies using shared schemas

### Critical Pitfalls

1. **Client-Only Validation Creates False Sense of Security** - Frontend validation is bypassable; always validate on server with shared schemas
2. **Validation Schema Drift** - Separate schema locations cause divergence; centralize in shared package
3. **Real-Time Validation Triggers Too Aggressively** - Validate on blur for initial feedback, debounce on-change (300-500ms)
4. **Missing Error State Reset** - Clear form errors at start of each submission attempt
5. **Inconsistent Error Message Formatting** - Create shared FormError component for consistency

## Implications for Roadmap

Based on research, the following phase structure is recommended:

### Phase 1: Foundation
**Rationale:** Shared schemas are the prerequisite for all other work - no validation can be unified without them.
**Delivers:** New Zod schemas in `@resume-hub/shared/forms/` for jobs, applications, bullets, and common validators
**Addresses:** Table stakes features - required fields, format validation, inline errors
**Avoids:** Pitfall #2 (schema drift) - centralizes schemas from the start

### Phase 2: Server Migration
**Rationale:** Server validation provides defense-in-depth; migrating first establishes the API contract before client changes.
**Delivers:** Server DTOs replaced with imports from @shared, nestjs-zod configured for automatic validation
**Uses:** nestjs-zod, shared Zod schemas
**Implements:** Backend validation layer with single source of truth

### Phase 3: Client Integration
**Rationale:** With shared schemas and server validation in place, client forms can now integrate Zod validation.
**Delivers:** React Hook Form integration with zodResolver, Controller wrappers for MUI components
**Avoids:** Pitfall #1 (client-only validation) - server already validates

### Phase 4: Polish
**Rationale:** UX improvements come after core functionality is working.
**Delivers:** Debounced real-time validation, custom error messages, error reset handling, consistent error display component
**Avoids:** Pitfalls #3 (aggressive validation), #4 (error reset), #5 (inconsistent formatting)

### Phase Ordering Rationale

- Foundation first because all subsequent phases depend on shared schemas
- Server migration before client ensures API contract is stable when client work begins
- Polish last ensures core functionality is tested before UX refinements
- This order directly maps to the Pitfall-to-Phase Mapping from research

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 3 (Client Integration):** May need research on specific form edge cases (nested forms, array fields)
- **Phase 4 (Polish):** Debounce timing and cross-field validation patterns may need UX testing

Phases with standard patterns (skip research-phase):
- **Phase 1 (Foundation):** Standard Zod schema patterns, well-documented
- **Phase 2 (Server Migration):** nestjs-zod has clear documentation

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Versions verified from official sources and existing dependencies |
| Features | HIGH | Based on codebase analysis of existing forms and standard patterns |
| Architecture | HIGH | Shared package already exists with Zod schemas; integration patterns standard |
| Pitfalls | MEDIUM | Established patterns from web dev community, web search unavailable |

**Overall confidence:** HIGH

### Gaps to Address

- **Specific form edge cases:** Array fields in BulletForm and nested structures may need custom Zod refinement strategies - address during Phase 3 implementation
- **Server error response format:** Need to verify nestjs-zod error response structure matches frontend expectations - test in Phase 2

## Sources

### Primary (HIGH confidence)
- Zod official documentation (zod.dev) — Schema validation patterns
- React Hook Form documentation — Form integration patterns
- Existing codebase: `/shared/package.json` — Zod already present
- Existing codebase: `/server/package.json` — nestjs-zod installed

### Secondary (HIGH confidence)
- Existing shared schemas: `/shared/src/resumes.schema.ts` — Zod patterns in use
- Existing forms: `/client/src/features/auth/components/LoginForm.tsx` — Current validation approach
- MUI components: TextField error/helperText patterns

### Tertiary (MEDIUM confidence)
- Stack Overflow / community patterns — Form validation integration with RTK Query (needs verification)

---
*Research completed: 2026-03-15*
*Ready for roadmap: yes*
