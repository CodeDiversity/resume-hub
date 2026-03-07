<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **URL Generation**: Use NanoID to generate a short, non-sequential, and URL-friendly identifier.
- **URL Readability**: The URL should not contain any human-readable information (like the resume name).
- **URL Length**: I will determine an appropriate length for the NanoID to ensure a balance between conciseness and collision resistance. A length of 10 characters is a reasonable starting point.
- **URL Collision Strategy**: If a generated URL already exists, the system will generate a new identifier and retry the operation.
- **PII to Strip**: I will determine the appropriate PII to strip, but will start with the assumption that email, phone number, and address are stripped, while the user's full name remains visible.
- **Public View Layout**: The public view will use the same layout as the private resume preview.
- **Contact Information Display**: The entire contact section will be hidden if it contains PII.
- **Downloadable Version**: The public view will offer a downloadable PDF with PII stripped.
- **Toggle Location**: The 'Public' toggle will be located on the main resume dashboard, next to each resume.
- **Generating the Link**: The public link will be generated the first time a resume is made public.
- **Revoking a Link**: When a user toggles a resume from 'Public' back to 'Private', the public link will be immediately deactivated and show a 'Not Found' page.
- **UI Feedback**: When a resume is made public, the user will receive a toast/snackbar notification with a 'Copy Link' button.
- **Authorization Check Location**: I will determine the most appropriate location for the authorization check, likely in the API controller or a dedicated middleware layer.
- **Public Resume Endpoint**: A new, unauthenticated endpoint (e.g., `/public/resumes/:slug`) will be created to handle public resume access.
- **Data Model Changes**: I will determine the best approach for data model changes, likely adding `isPublic` (boolean) and `publicSlug` (string) fields to the `Resume` model.
- **Error Handling for Private Resumes**: A `404 Not Found` HTTP status code will be returned for a private or non-existent public resume link.

### Claude's Discretion
None explicitly listed in CONTEXT.md.

### Deferred Ideas (OUT OF SCOPE)
- Custom Slugs (e.g., `/r/jdoe-senior-eng`) - *Deferred to v3.1*
- View Analytics (tracking visitor stats) - *Deferred to v3.1*
- Password-protected links - *Deferred to v3.2*
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| SHARE-01 | Public Sharable Links | NanoID logic and database additions (`publicSlug`) to enable toggling visibility. |
| SHARE-02 | PII Stripping (Public View) | PII omission mapped to `@react-pdf/renderer` rendering logic, nulling out properties. |
| SHARE-03 | Search Engine Privacy | `react-helmet-async` inclusion to inject `noindex` into the head. |
| SHARE-04 | Private Access | Express route error handling returning `NotFoundException` (404) natively via NestJS when private. |
</phase_requirements>

# Phase 47: Public Sharing Foundation - Research

**Researched:** 2024-05
**Domain:** Secure public sharing, database schema extensions, PII omission
**Confidence:** HIGH

## Summary

This phase implements a foundational "public link" sharing mechanism for user resumes. It requires modifying the Prisma `Resume` model to include `isPublic` and `publicSlug`, generating URLs using `nanoid`, ensuring search engine privacy using `react-helmet-async`, and stripping Personal Identifiable Information (PII) before serving the resume logic.

**Primary recommendation:** Use `nanoid@3.3.8` for server-side generation to remain compatible with NestJS CommonJS, securely strip PII directly inside the API query (not just in the client), and utilize `react-helmet-async` for client-side meta tags.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| nanoid | 3.3.8 | Generating URL-safe unique slugs. | NanoID is faster and smaller than UUID. Version 3.3.8 is the latest CJS-compatible version, ideal for NestJS compiled to CommonJS. |
| react-helmet-async | 2.0.5 | Search engine privacy (noindex). | Safely injects meta tags dynamically in React apps, replacing the deprecated `react-helmet`. |
| Prisma | 6.x | Schema migrations for slug logic. | Project standard ORM; simple `@@index([publicSlug])` addition. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @react-pdf/renderer | (existing) | PDF generation. | When downloading the PII-stripped version from the public view. |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| nanoid | crypto.randomUUID() | NanoID is shorter (e.g., 10 characters), whereas UUID is fixed 36 characters and less URL-friendly. |
| react-helmet-async | custom React hooks modifying `document.head` | Custom hooks can have race conditions and don't compose well with server-side rendering or nested routes. |

**Installation:**
```bash
# Server (Backend)
npm install nanoid@3.3.8 --prefix server

# Client (Frontend)
npm install react-helmet-async --prefix client
```

## Architecture Patterns

### Recommended Project Structure
For backend (NestJS), changes will reside in the `resumes` module:
```
server/src/resumes/
├── resumes.controller.ts  # Add PATCH /:id/public toggle
├── public-resumes.controller.ts # NEW: Add GET /public/:slug
├── resumes.service.ts     # Generate nanoid & strip PII
```
For frontend (Vite/React):
```
client/src/features/resumes/
├── components/
│   ├── PublicResumeView.tsx  # Dedicated wrapper with helmet
│   └── resume-pdf/           # (existing) handle missing PII gracefully
```

### Pattern 1: PII Stripping at the Data Access Layer
**What:** The backend returns a sanitized User object when queried via the public slug endpoint.
**When to use:** Always when serving public data to prevent accidental client-side leakage.
**Example:**
```typescript
// Source: NestJS / Prisma Official Docs pattern
async getPublicResume(slug: string) {
  const resume = await this.prisma.resume.findFirst({
    where: { publicSlug: slug, isPublic: true },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          // Explicitly NOT selecting email, phone, city, state
        }
      }
    }
  });
  if (!resume) throw new NotFoundException();
  return resume;
}
```

### Pattern 2: Dynamic Document Meta Tags
**What:** Wrapping the public view route in a helmet provider.
**Example:**
```tsx
import { Helmet } from 'react-helmet-async';

export function PublicResumeView() {
  return (
    <>
      <Helmet>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      {/* View code */}
    </>
  );
}
```

### Anti-Patterns to Avoid
- **Anti-pattern:** Stripping PII on the client side. The JSON payload must never contain `user.email` or `user.phone` from the public endpoint, otherwise malicious actors can inspect network traffic.
- **Anti-pattern:** Re-using the authenticated `/api/resumes/:id` endpoint with conditional logic. Instead, create a dedicated `/api/resumes/public/:slug` endpoint without the `JwtAuthGuard`.
- **Anti-pattern:** Using NanoID v4+ or v5+ in NestJS while the compiler is `CommonJS`. This will cause `ERR_REQUIRE_ESM` crashes.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Short ID Generation | Custom Math.random() strings | `nanoid` | Avoids collision vulnerabilities and non-URL-safe characters. |
| Meta tag management | `document.title = ...` and custom DOM append logic | `react-helmet-async` | Handles cleanup, unmounting, and precedence properly in React. |

**Key insight:** Security and privacy rules (like 404s for private state, or PII omission) should always be enforced by the server, relying on database-level selection and robust HTTP status codes, never client-side hiding.

## Common Pitfalls

### Pitfall 1: NanoID Import Errors in NestJS
**What goes wrong:** `import { nanoid } from 'nanoid'` throws runtime errors.
**Why it happens:** NanoID is ESM-only from v4 onwards. NestJS compiling to CommonJS cannot natively `require` it.
**How to avoid:** Explicitly install `nanoid@3` for the server project, which retains CommonJS support.

### Pitfall 2: @react-pdf/renderer Crashing on Null Properties
**What goes wrong:** PDF rendering fails when `user.email` or `user.phone` is omitted.
**Why it happens:** In `PDFLayout.tsx`, rendering hardcoded strings or expecting strict string values that suddenly become `undefined` or `null` will throw unhandled exceptions.
**How to avoid:** Implement strict optional chaining and conditional rendering in PDF components (`{user?.email && <Text>{user.email}</Text>}`).

### Pitfall 3: Race Conditions on NanoID Generation
**What goes wrong:** Two resumes might theoretically generate the same NanoID slug.
**Why it happens:** Concurrency on generation without database uniqueness constraints.
**How to avoid:** Implement a retry mechanism when saving the NanoID to the database (catching the unique constraint violation `P2002` in Prisma), and ensure `@@unique([publicSlug])` exists in `schema.prisma`.

## Code Examples

### Generating Unique NanoID slug with Retry
```typescript
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { nanoid } from 'nanoid';
import { Prisma } from '@prisma/client';

@Injectable()
export class ResumesService {
  constructor(private prisma: PrismaService) {}

  async generatePublicSlug(resumeId: string): Promise<string> {
    const maxRetries = 3;
    for (let i = 0; i < maxRetries; i++) {
      const slug = nanoid(10);
      try {
        await this.prisma.resume.update({
          where: { id: resumeId },
          data: { publicSlug: slug, isPublic: true },
        });
        return slug;
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
          continue; // Collision detected, retry
        }
        throw error;
      }
    }
    throw new InternalServerErrorException('Failed to generate unique public URL');
  }
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| react-helmet | react-helmet-async | 2020 | Solves React concurrent mode and memory leak issues. |
| UUID v4 | NanoID | 2018+ | Shorter, more readable URLs for sharing (10 chars vs 36 chars). |

## Open Questions

1. **PDF Download Structure**
   - What we know: The public view requires a downloadable PDF without PII.
   - What's unclear: Does the client re-generate the PDF using `@react-pdf/renderer` with the public data payload, or does the server pre-render it?
   - Recommendation: Since `@react-pdf/renderer` is currently used on the client, the client should generate it dynamically using the fetched, sanitized public data payload.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Jest (Server) / Vitest (Client) |
| Config file | `server/jest.config.js` / `client/vitest.config.ts` |
| Quick run command | `npm test --prefix server` / `npm run test:run --prefix client` |
| Full suite command | `npm test --prefix server && npm run test:run --prefix client` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| SHARE-01 | Toggle generates NanoID and updates DB | unit | `npm test --prefix server -- resumes.service.spec.ts` | ✅ Wave 0 |
| SHARE-02 | Public endpoint strips PII fields | integration | `npm test --prefix server -- public-resumes.controller.spec.ts` | ❌ Wave 0 |
| SHARE-03 | Helmet injects `noindex` tag | unit | `npm run test:run --prefix client -- PublicResumeView.test.tsx` | ❌ Wave 0 |
| SHARE-04 | Private slug returns 404 | integration | `npm test --prefix server -- public-resumes.controller.spec.ts` | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `npm test --prefix <workspace> -- <specific-test-file>`
- **Per wave merge:** `npm test --prefix server && npm run test:run --prefix client`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `server/src/resumes/public-resumes.controller.spec.ts` — covers SHARE-02 and SHARE-04
- [ ] `client/src/features/resumes/components/PublicResumeView.test.tsx` — covers SHARE-03
- [ ] Framework install: `npm i react-helmet-async` for client.

## Sources

### Primary (HIGH confidence)
- Official Node/Prisma Docs - `select` usage for omitting PII (HIGH)
- Official React Helmet Async Repo - Standard approach for noindex (HIGH)

### Secondary (MEDIUM confidence)
- NanoID documentation regarding ESM/CommonJS limitations in Node 18+ environments like NestJS (MEDIUM)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Directly aligned with the NestJS/React tech stack.
- Architecture: HIGH - Follows existing REST and Prisma conventions.
- Pitfalls: HIGH - Node ESM vs CJS issues with nanoid are well-documented and frequently break builds.

**Research date:** 2024-05
**Valid until:** 2024-11
