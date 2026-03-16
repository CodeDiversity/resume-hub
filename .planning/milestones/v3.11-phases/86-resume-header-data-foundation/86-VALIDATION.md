# Phase 86: Resume Header Data Foundation - VALIDATION.md

## Validation Strategy
The goal of this phase is to ensure the data foundation for resume headers is solid. Validation will focus on schema integrity, data normalization correctness, and the "snapshot-and-freeze" behavior.

## Success Criteria (Goal-Backward)

| ID | Observable Truth | Verification Method |
|----|-----------------|-------------------|
| TRUTH-01 | Editing a user's global profile DOES NOT change the contact header on existing resumes. | Create resume, change user profile, verify resume header remains unchanged via API. |
| TRUTH-02 | Resume headers display user-provided contact info instead of internal resume metadata (name, jobId). | Verify `headerDisplayName` can be different from `Resume.name`. |
| TRUTH-03 | Phone numbers are normalized to National format (e.g., (555) 123-4567). | Unit test `normalizePhone`. |
| TRUTH-04 | LinkedIn and Website URLs are normalized to canonical HTTPS URLs. | Unit tests `normalizeLinkedIn` and `normalizeWebsite`. |

## Test Plan

### Unit Tests (Shared Utilities)
- `shared/src/utils/normalization.spec.ts`: Verify normalization of varied inputs for phone, LinkedIn, and websites.

### Integration Tests (Server Service)
- `server/src/resumes/__tests__/resumes.service.spec.ts`:
    - `create`: Verify profile snapshotting logic.
    - `update`: Verify normalization is applied on update.
    - Verify that user profile changes don't leak into resumes.

## Verification Commands
- `npx prisma generate`
- `npm test shared/src/utils/normalization.spec.ts`
- `npm test server/src/resumes/__tests__/resumes.service.spec.ts`
