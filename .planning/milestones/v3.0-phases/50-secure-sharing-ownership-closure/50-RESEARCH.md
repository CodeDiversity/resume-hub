# Phase 50: Secure Sharing Ownership Closure - Research

**Researched:** 2026-03-06
**Domain:** NestJS authorization hardening for resume sharing
**Confidence:** HIGH

## User Constraints

No phase-specific `CONTEXT.md` exists for Phase 50.

Relevant locked project decisions inherited from Phase 47 and current milestone artifacts:
- Keep the existing dashboard sharing UX and `PATCH /resumes/:id/public` contract.
- Preserve NanoID-based slug generation, bounded retry behavior, and current public/private semantics.
- Preserve private-link privacy masking: unauthorized or invalid public access should continue to resolve as not found.
- Close the milestone audit blocker without redesigning sharing or adding new sharing features.

## Summary

Phase 50 is a narrow server-side authorization closure, not a new sharing feature. The existing sharing foundation already satisfies slug generation, public read access, PII stripping, and dashboard controls. The uncovered gap is that `PATCH /resumes/:id/public` is authenticated but not ownership-scoped: [`server/src/resumes/resumes.controller.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/resumes.controller.ts) calls the service without `req.user.id`, and [`server/src/resumes/resumes.service.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/resumes.service.ts) updates by `id` only.

The repo already has a standard pattern for secured writes: authenticated controllers pass `req.user.id`, and services use Prisma `where: { id, userId }` for update/delete operations. Resume update/delete already follow that pattern. Planning should treat the public toggle as an outlier to align with the rest of the module, while preserving the existing client mutation contract and public slug behavior.

Attempts to toggle another user's resume should fail the same way the product already hides private/non-existent public resumes: safely, without existence disclosure. For this codebase, that means ownership-scoped update attempts should surface as `NotFoundException`, not `ForbiddenException`, so a caller cannot distinguish “resume exists but belongs to someone else” from “resume does not exist.”

**Primary recommendation:** Pass authenticated `userId` into `togglePublicVisibility`, scope both public and private updates by `{ id, userId }`, and translate non-owned or missing writes into `NotFoundException` while preserving current dashboard behavior for the owner.

## Standard Stack

### Core

| Library / Pattern | Current Use | Planning Guidance |
|---|---|---|
| NestJS controller + `JwtAuthGuard` | Authenticated resume routes | Keep auth at controller level; add ownership input to the toggle action, do not move auth to client logic. |
| Prisma ownership-scoped writes | Common across jobs, skills, work history, resumes update/delete | Use `where: { id, userId }` for the toggle write path too. |
| `nanoid@3.3.8` retry loop | Existing public slug generation | Reuse exactly as-is; Phase 50 is not the place to revisit slug strategy. |
| RTK Query mutation | Dashboard toggle flow | Keep `togglePublicVisibility({ id, isPublic })` unchanged on the client unless tests reveal a contract mismatch. |

### Supporting

| Existing Artifact | Role in Phase 50 |
|---|---|
| [`server/src/resumes/public-resumes.controller.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/public-resumes.controller.ts) | Confirms public read path already masks missing/private resumes with 404. |
| [`client/src/pages/Dashboard.tsx`](/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/pages/Dashboard.tsx) | Confirms desired owner UX that must remain intact. |
| [`server/src/resumes/__tests__/resumes.service.spec.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/__tests__/resumes.service.spec.ts) | Existing unit test home for slug generation and toggle behavior; extend here first. |

## Architecture Patterns

### Pattern 1: Authenticated controller passes identity, service enforces ownership

Current secure write pattern in this repo:
- Controller extracts `req.user.id`.
- Service constrains Prisma mutation by both resource id and user id.
- Missing or non-owned resources are handled the same way.

Phase 50 should make the toggle endpoint conform to the same pattern already used by:
- [`server/src/resumes/resumes.service.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/resumes.service.ts) for `update` and `remove`
- [`server/src/jobs/jobs.service.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/jobs/jobs.service.ts)
- multiple other CRUD services across the server

### Pattern 2: Privacy masking through not-found responses

The milestone audit explicitly requires failed cross-user toggles to avoid leaking existence details. The existing public sharing implementation already uses `NotFoundException` for both missing and private slugs. Phase 50 should apply the same privacy posture to the authenticated toggle write path for non-owned resources.

Practical planning implication:
- Do not use `ForbiddenException` for “resume exists but belongs to someone else.”
- Do not preflight with a readable `findOne(id, userId)` plus differentiated errors unless the final behavior still collapses to not found.

### Pattern 3: Preserve mutation shape and dashboard workflow

The dashboard already owns the UX:
- toggle switch
- success snackbar when going public
- success snackbar when going private
- generic failure snackbar on error

This phase should be planned as server hardening with only minimal client impact, ideally zero product-level UX changes. The API response shape for a successful owner toggle should stay compatible with the current dashboard flow, including `publicSlug` when enabling sharing.

## Don't Hand-Roll

| Problem | Don’t Build | Use Instead | Why |
|---|---|---|---|
| Ownership authorization | Custom branching in the client or ad hoc ID comparisons | Existing server-side `req.user.id` + Prisma ownership-scoped write pattern | Keeps security authoritative on the server. |
| Existence masking | Separate “forbidden” and “not found” behaviors for cross-user toggles | Single not-found failure mode | Matches milestone requirement to avoid leaking existence details. |
| Share-link behavior | Regenerating slugs on every toggle or clearing slug unnecessarily | Existing slug persistence behavior | Avoids changing user-visible sharing semantics outside scope. |

## Common Pitfalls

### Pitfall 1: Fixing only the controller signature

What goes wrong:
- Controller passes `userId`, but service still updates with `where: { id }`.

Why it matters:
- The code appears “wired for auth” but the vulnerability remains.

How to avoid:
- Plan the controller and service changes as one atomic server task, with tests that assert Prisma receives `{ id, userId }`.

### Pitfall 2: Leaking resume existence through error choice

What goes wrong:
- Non-owner toggle attempts throw `ForbiddenException` or a custom message that confirms the resume exists.

Why it matters:
- Violates the phase success criterion and the audit blocker intent.

How to avoid:
- Normalize missing and non-owned toggle attempts to `NotFoundException` or equivalent externally indistinguishable behavior.

### Pitfall 3: Breaking the owner dashboard success flow

What goes wrong:
- Authorization hardening changes the returned record shape, slug generation timing, or success path.

Why it matters:
- The audit blocker is security-specific; introducing UX regression expands scope unnecessarily.

How to avoid:
- Keep successful owner responses identical to current behavior and verify dashboard toggling still works end to end.

### Pitfall 4: Testing only the happy path

What goes wrong:
- Existing tests still pass because they only verify owner success and slug retry logic.

Why it matters:
- The original bug is specifically an authorization regression.

How to avoid:
- Add explicit tests for non-owner enable, non-owner disable, and missing resume cases.

## Code Examples

### Recommended controller/service shape

```ts
// server/src/resumes/resumes.controller.ts
@Patch(':id/public')
@UsePipes(ZodValidationPipe)
togglePublicVisibility(
  @Param('id') id: string,
  @Body() data: TogglePublicVisibilityDto,
  @Request() req: RequestWithUser,
) {
  return this.resumesService.togglePublicVisibility(id, req.user.id, data.isPublic);
}
```

```ts
// server/src/resumes/resumes.service.ts
async togglePublicVisibility(id: string, userId: string, isPublic: boolean) {
  try {
    if (!isPublic) {
      return await this.prisma.resume.update({
        where: { id, userId },
        data: { isPublic: false },
        include: { job: true },
      });
    }

    for (let attempt = 0; attempt < ResumesService.PUBLIC_SLUG_MAX_ATTEMPTS; attempt++) {
      try {
        return await this.prisma.resume.update({
          where: { id, userId },
          data: {
            isPublic: true,
            publicSlug: nanoid(ResumesService.PUBLIC_SLUG_LENGTH),
          },
          include: { job: true },
        });
      } catch (error) {
        if (this.isUniqueConstraintError(error) && attempt < ResumesService.PUBLIC_SLUG_MAX_ATTEMPTS - 1) {
          continue;
        }

        throw this.mapToggleError(error);
      }
    }
  } catch (error) {
    throw this.mapToggleError(error);
  }
}
```

### Recommended error mapping

```ts
private mapToggleError(error: unknown) {
  const code = (error as Prisma.PrismaClientKnownRequestError | undefined)?.code;

  if (code === 'P2025') {
    throw new NotFoundException('Resume not found');
  }

  return error;
}
```

Planning note:
- Keep `P2002` slug-collision retry handling distinct from `P2025` not-found ownership failures.
- If the service currently relies on Prisma throwing for missing composite writes, tests should lock that in.

## Implementation Notes

### What should change

- [`server/src/resumes/resumes.controller.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/resumes.controller.ts): pass `req.user.id` into the toggle method.
- [`server/src/resumes/resumes.service.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/resumes.service.ts): change signature to `(id, userId, isPublic)` and scope all updates by ownership.
- [`server/src/resumes/__tests__/resumes.service.spec.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/__tests__/resumes.service.spec.ts): add negative coverage for non-owner and missing-resume cases; update existing positive assertions to expect `{ id, userId }`.
- Possibly add a controller spec if the phase plan wants explicit proof that the controller forwards `req.user.id`, but the highest-value coverage is still in service tests.

### What should not change

- Shared Zod DTOs in [`shared/src/resumes.schema.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/shared/src/resumes.schema.ts)
- Client mutation input shape in [`client/src/features/resumes/resumesApi.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/resumes/resumesApi.ts)
- Dashboard copy-link / success snackbar behavior in [`client/src/pages/Dashboard.tsx`](/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/pages/Dashboard.tsx)
- Public slug read path and PII stripping in [`server/src/resumes/public-resumes.controller.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/public-resumes.controller.ts)

## Validation Architecture

### Required automated coverage

| Requirement | Behavior to prove | Best test location |
|---|---|---|
| SHARE-01 | Owner can still enable sharing and receive a public slug | [`server/src/resumes/__tests__/resumes.service.spec.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/__tests__/resumes.service.spec.ts) |
| SHARE-04 | Owner can still disable sharing | [`server/src/resumes/__tests__/resumes.service.spec.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/__tests__/resumes.service.spec.ts) |
| SHARE-01 / SHARE-04 | Non-owner enable attempt fails without existence leak | [`server/src/resumes/__tests__/resumes.service.spec.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/__tests__/resumes.service.spec.ts) |
| SHARE-01 / SHARE-04 | Non-owner disable attempt fails without existence leak | [`server/src/resumes/__tests__/resumes.service.spec.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/__tests__/resumes.service.spec.ts) |
| Regression guard | Dashboard toggle still uses same API contract | targeted client test only if server change forces it; otherwise existing flow may not need new client coverage |

### Validation commands mandated by the repo

From the repository root:

```bash
npm run lint:ci
npm run test:ci
```

Useful targeted checks during implementation:

```bash
npm test --prefix server -- resumes.service.spec.ts
```

## Open Questions

1. Should Phase 50 add a controller-level test, or is service-level ownership coverage sufficient?
Recommendation: plan service-level tests as mandatory and controller-level forwarding tests as optional if the team wants extra guardrails.

2. Does the server currently map Prisma `P2025` to HTTP 404 consistently in resumes flows?
Recommendation: verify during implementation and make the mapping explicit in `togglePublicVisibility` if it is not already guaranteed.

3. Is there any existing e2e harness for authenticated resume mutations?
Current evidence suggests unit coverage is the primary pattern here; if no e2e harness exists, avoid expanding scope.

## Sources

### Primary (HIGH confidence)

- [`/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/STATE.md`](/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/STATE.md)
- [`/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/REQUIREMENTS.md`](/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/REQUIREMENTS.md)
- [`/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/v3.0-MILESTONE-AUDIT.md`](/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/v3.0-MILESTONE-AUDIT.md)
- [`/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/milestones/v3.0-phases/47-public-sharing-foundation/47-VERIFICATION.md`](/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/milestones/v3.0-phases/47-public-sharing-foundation/47-VERIFICATION.md)
- [`/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/milestones/v3.0-phases/47-public-sharing-foundation/47-RESEARCH.md`](/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/milestones/v3.0-phases/47-public-sharing-foundation/47-RESEARCH.md)
- [`/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/resumes.controller.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/resumes.controller.ts)
- [`/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/resumes.service.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/resumes.service.ts)
- [`/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/__tests__/resumes.service.spec.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/__tests__/resumes.service.spec.ts)
- [`/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/public-resumes.controller.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/public-resumes.controller.ts)
- [`/Users/michaelrobert/Documents/GitHub/resume-hub/server/prisma/schema.prisma`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/prisma/schema.prisma)
- [`/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/pages/Dashboard.tsx`](/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/pages/Dashboard.tsx)
- [`/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/resumes/resumesApi.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/resumes/resumesApi.ts)

## Research Notes

- No project-specific skill directories were present under `.claude/skills/` or `.agents/skills/`.
- No Phase 50 `CONTEXT.md` was present, so this research is based on milestone artifacts, existing Phase 47 sharing decisions, and current code patterns.
