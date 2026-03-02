# Codebase Concerns

**Analysis Date:** 2026-03-01

## Tech Debt

**Large Component Files:**
- Issue: Several components exceed 300 lines, making them harder to maintain and test
- Files: `client/src/features/resumes/components/ResumeBuilder.tsx` (472 lines), `client/src/features/resumes/components/ResumePDF.tsx` (352 lines), `client/src/features/bullets/components/BulletLibrary.tsx` (317 lines)
- Impact: Higher cognitive load for modifications, harder to debug, slower builds
- Fix approach: Extract sub-components (e.g., SortableSection, SectionControls from ResumeBuilder) into separate files

**Repeated Route Pattern:**
- Issue: App.tsx contains 14 nearly identical ProtectedRoute + AuthenticatedLayout combinations
- Files: `client/src/App.tsx` (lines 49-198)
- Impact: Code duplication, harder to maintain consistent layout behavior
- Fix approach: Create a reusable `ProtectedPage` wrapper component

**Centralized Error Handling Missing:**
- Issue: Each service file has nearly identical try/catch + error.json().catch() patterns
- Files: `client/src/services/*.ts` (11+ files with duplicate error handling)
- Impact: Inconsistent error messages, duplicated code
- Fix approach: Create a centralized `handleApiError` utility function

## Known Bugs

**No Active Bugs Identified:**
- No TODO/FIXME/HACK comments found in source code
- All verification phases passed with no anti-patterns detected

## Security Considerations

**Environment Variables Present:**
- Risk: `.env` files exist at project root and in client/server directories
- Files: `.env`, `client/.env`, `server/.env`
- Current mitigation: Should be gitignored (verify .gitignore contains these)
- Recommendations: Ensure `.env` files are never committed; use secrets management for production

**JWT Secret Configuration:**
- Risk: JWT authentication relies on secret from environment
- Files: `server/src/auth/auth.service.ts`
- Current mitigation: Uses ConfigService for secret retrieval
- Recommendations: Add validation for JWT_SECRET presence at startup; implement token refresh mechanism

**CORS Configuration:**
- Risk: CORS origins read from environment variable
- Files: `server/src/main.ts` (line 21)
- Current mitigation: Whitelist-based origin validation
- Recommendations: Validate CORS origins at startup; log warnings for overly permissive settings

## Performance Bottlenecks

**No Pagination:**
- Problem: All list endpoints return all records without pagination
- Files: `server/src/bullets/bullets.service.ts`, `server/src/jobs/jobs.service.ts`, similar for other entities
- Cause: Database queries fetch all matching rows
- Improvement path: Implement cursor-based or offset pagination for all list endpoints; add query parameter validation for page size limits

**Large JSON Columns:**
- Problem: Resume model stores `selectedBullets` and `sections` as JSON, making them difficult to query efficiently
- Files: `server/prisma/schema.prisma` (lines 118-119)
- Impact: Cannot efficiently search/filter resumes by content
- Improvement path: Consider separate tables for bullet-section relationships if querying needs arise

**Bundle Size:**
- Problem: Large components loaded as single chunks
- Files: `client/src/features/resumes/components/ResumeBuilder.tsx`
- Impact: Slower initial load times
- Improvement path: Implement code splitting; lazy load PDF generation

## Fragile Areas

**Resume PDF Generation:**
- Files: `client/src/features/resumes/components/ResumePDF.tsx` (352 lines)
- Why fragile: Complex PDF generation with many conditional renders; @react-pdf/renderer has limited debugging capabilities
- Safe modification: Test PDF output after any changes; maintain backup of template
- Test coverage: Limited - no dedicated PDF tests found

**Parser Service:**
- Files: `client/src/hooks/useJDParser.ts`, `server/src/parser/parser.service.ts`
- Why fragile: Regex-based parsing is brittle; edge cases in job descriptions easily break parsing
- Safe modification: Add comprehensive test cases for different JD formats
- Test coverage: Basic tests exist but may not cover all formats

**Work History Import:**
- Files: `client/src/features/work-history/components/ImportDialog.tsx`, `server/src/work-history/parsers/work-history.parser.ts`
- Why fragile: Import parsing relies on text format assumptions that vary by source
- Safe modification: Test with various resume/LinkedIn export formats

## Scaling Limits

**Database Connection Pool:**
- Current capacity: Not configured explicitly (Prisma default)
- Limit: Default PGBouncer or connection limits may be hit under high load
- Scaling path: Configure Prisma connection pool; consider PgBouncer for production

**API Rate Limiting:**
- Current capacity: `@nestjs/throttler` installed but may not be fully configured
- Limit: No explicit rate limits observed in controllers
- Scaling path: Configure per-user rate limits; add Redis-backed throttling for distributed deployment

## Dependencies at Risk

**bcryptjs:**
- Risk: Using older bcryptjs instead of native bcrypt
- Impact: Slower hashing compared to native implementation; less actively maintained
- Migration plan: Consider migration to bcrypt (native) or argon2 for better security/performance

**React 19 (Cutting Edge):**
- Risk: Using React 19.2.0 which is very recent
- Impact: Potential compatibility issues with third-party libraries; fewer community examples
- Migration plan: Monitor for breaking changes; test thoroughly with each minor update

**@react-pdf/renderer v4:**
- Risk: Version 4.3.2 is relatively new
- Impact: API changes may require updates; fewer migration guides available
- Migration plan: Lock version; test PDF generation thoroughly on updates

## Missing Critical Features

**Test Coverage Gaps:**
- Problem: Many services and components lack unit tests
- What's not tested:
  - Client services: `parser.ts`, `projects.ts`, `education.ts`, `skills.ts`, `training.ts`, `workHistory.ts`
  - Server controllers: Most lack endpoint-level tests
  - React components: Most page-level components untested
- Files: `client/src/services/*.ts` (6 untested), `client/src/pages/*.tsx` (most untested)
- Risk: Bugs may go unnoticed; refactoring is riskier without tests
- Priority: Medium - add tests for high-value paths first (resume building, authentication, job applications)

**Input Validation on Server:**
- Risk: While ValidationPipe is enabled, some DTOs may lack comprehensive validation
- Files: `server/src/**/dto/*.ts`
- Priority: Low - class-validator provides good coverage but should be audited

**Error Logging:**
- Problem: No centralized error logging service
- Impact: Difficult to track errors in production
- Priority: Medium - integrate error tracking service (Sentry, LogRocket)

---

*Concerns audit: 2026-03-01*
