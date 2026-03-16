# Research - Phase 86: Resume Header Data Foundation

**Researched:** 2024-03-22
**Domain:** Persistence, Data Normalization, Schema Design
**Confidence:** HIGH

## Summary
Phase 86 establishes the data contract for resume-owned contact headers. The technical foundation is largely prepared in the codebase but requires database synchronization and verification of the snapshotting logic. The fields are already defined in the Prisma schema and DTOs, but the database migrations are missing.

## User Constraints (from CONTEXT.md)

### Locked Decisions
- **Starting values and ownership**: Existing and new resumes receive a one-time snapshot of current profile contact data. After snapshotting, data is frozen and does not auto-sync with profile edits. Missing fields are stored as blank.
- **Saved header contract**: Fields include `headerDisplayName` (seeded from profile), `headerTitle` (optional, separate from target job), `headerEmail`, `headerPhone`, `headerLinkedIn`, `headerWebsite`, and `headerLocation` (flexible string).
- **Validation and normalization**: Invalid values block save. Email is validated but preserved. Phone normalized to clean display format. LinkedIn/Website normalized to canonical URLs.

### Claude's Discretion
- Exact field labels, helper copy, and validation error wording.
- Exact trigger point for the snapshot.
- Normalized phone display format.
- Internal schema shape.

## Standard Stack
- **ORM**: Prisma (PostgreSQL)
- **Validation**: Zod (Shared schemas), `class-validator` (NestJS DTOs)
- **Normalization**: `libphonenumber-js` (Phone), standard `URL` API (Links)
- **Backend**: NestJS

## Architecture Patterns
- **Snapshot Pattern**: The `ResumesService.create` method should fetch the `User` profile and populate `header*` fields if not provided.
- **Normalization at Edge**: Normalization logic should be centralized in `shared/src/utils/normalization.ts` and applied in the service layer before Prisma calls.
- **Separation of Concerns**: Internal metadata (`name`, `jobId`) remains separate from `headerDisplayName` and `headerTitle`.

## Common Pitfalls
- **Migration Gap**: The `schema.prisma` contains the new fields, but no migration file exists in `server/prisma/migrations`. This will cause "column does not exist" errors.
- **Backfill Necessity**: Existing resumes need a migration or script to snapshot current user profile data into the new columns to avoid them being null/blank for existing users.
- **Normalization Discrepancy**: Ensure the client-side cleanup (seen in `ProfilePage.tsx`) matches the server-side normalization in `ResumesService`.

## Validation Architecture (Nyquist)
- **Framework**: Jest (Server), Vitest (Client).
- **Test Map**:
    - **FMT-01**: `server/src/resumes/__tests__/resumes.service.spec.ts` should verify normalization of phone/links.
    - **HEAD-04**: Verify `name` and `jobId` are not returned or used in the header model via DTO tests.
- **Gaps**: Existing tests cover creation but may not fully verify the "freeze" behavior after initial snapshot.

## Implementation Guide
1. **Database**: Generate and run a migration to add the 7 `header*` columns to the `Resume` table.
2. **Backfill**: Create a script/migration to update existing resumes with current profile data.
3. **Service Logic**: Ensure `ResumesService.update` preserves the "snapshot and freeze" rule (only updates fields when explicitly changed in the payload).
