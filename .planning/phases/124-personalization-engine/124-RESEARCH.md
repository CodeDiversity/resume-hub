# Phase 124: Personalization Engine - Research

**Researched:** 2026-03-22
**Domain:** Cover letter placeholder substitution utility
**Confidence:** HIGH

## Summary

Phase 124 implements a client-side variable substitution utility for cover letter placeholders. The utility replaces `{{company}}`, `{{jobTitle}}`, and `{{hiringManager}}` placeholders in cover letter content blocks with application-specific values. This requires both a new utility function and a backend model change (adding `hiringManager` to Application).

**Primary recommendation:** Implement `substitutePlaceholders(content, values)` as a pure utility function in `client/src/features/coverLetters/utils/`, and add `hiringManager` as an optional string field to the Application model.

## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** Client-side utility function (e.g., `substitutePlaceholders(content, values)`) placed in `client/src/features/coverLetters/utils/` directory
- **D-02:** Double-brace syntax: `{{company}}`, `{{jobTitle}}`, `{{hiringManager}}`
- **D-03:** Fallback: if `company` or `jobTitle` is blank/missing, show raw placeholder text; if `hiringManager` is blank, fall back to "Hiring Manager"
- **D-04:** Add `hiringManager` field to Application model (not Job model)
- **D-05:** Utility receives values as an object: `{company, jobTitle, hiringManager}`
- **D-06:** Substitution applies to all content blocks: salutation, opening, body[], closing, signature
- **D-07:** Placeholder is `{{jobTitle}}` but Job model field is `title` - calling code must map
- **D-08:** Add `hiringManager` string? field to Application model in Prisma schema, CreateApplicationDto, UpdateApplicationDto
- **D-09:** Missing keys in values object leave placeholder as-is; empty string values apply fallback rules

### Deferred Ideas (OUT OF SCOPE)

None - discussion stayed within phase scope.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| PER-01 | Cover letter templates support {{company}} placeholder | Utility regex replacement of `{{company}}` with `values.company` |
| PER-02 | Cover letter templates support {{jobTitle}} placeholder | Utility regex replacement of `{{jobTitle}}` with `values.jobTitle` |
| PER-03 | Cover letter templates support {{hiringManager}} placeholder with fallback to "Hiring Manager" | Utility regex replacement with fallback logic |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| TypeScript | (project default) | Type safety for utility | Required by project |
| Vitest | (project default) | Unit testing for utility | Project test framework |

### No External Dependencies Required

This phase uses no external libraries - pure TypeScript string replacement with regex.

## Architecture Patterns

### Recommended Project Structure

```
client/src/features/coverLetters/
├── utils/
│   ├── substitutePlaceholders.ts   # NEW: Main utility function
│   └── __tests__/
│       └── substitutePlaceholders.test.ts  # NEW: Unit tests
├── components/
│   └── ... (existing)
├── types/
│   └── coverLetter.d.ts  (existing - contains CoverLetterContent type)
```

### Pattern 1: Pure Utility Function

**What:** `substitutePlaceholders(content: CoverLetterContent, values: PersonalizationValues): CoverLetterContent`

**When to use:** When previewing or generating PDF for a cover letter linked to an application

**Implementation:**
```typescript
// Types
interface PersonalizationValues {
  company: string;
  jobTitle: string;
  hiringManager: string;
}

type SubstitutionResult = {
  [K in keyof CoverLetterContent]: CoverLetterContent[K] extends string[] ? string[] : string;
};

// Main function
export function substitutePlaceholders(
  content: CoverLetterContent,
  values: PersonalizationValues
): CoverLetterContent {
  return {
    salutation: replaceInString(content.salutation, values),
    opening: replaceInString(content.opening, values),
    body: content.body.map(b => replaceInString(b, values)),
    closing: replaceInString(content.closing, values),
    signature: replaceInString(content.signature, values),
  };
}

function replaceInString(text: string, values: PersonalizationValues): string {
  let result = text;

  // {{company}} - blank/missing shows raw placeholder
  result = result.replace(/\{\{company\}\}/g, values.company || '{{company}}');

  // {{jobTitle}} - blank/missing shows raw placeholder
  result = result.replace(/\{\{jobTitle\}\}/g, values.jobTitle || '{{jobTitle}}');

  // {{hiringManager}} - blank/missing falls back to "Hiring Manager"
  const hm = values.hiringManager?.trim();
  result = result.replace(/\{\{hiringManager\}\}/g, hm || 'Hiring Manager');

  return result;
}
```

### Pattern 2: Backend Model Extension

**What:** Add optional `hiringManager` field to Application model

**Files to modify:**
1. `server/prisma/schema.prisma` - Add `hiringManager String?` to Application model
2. `server/src/applications/dto/create-application.dto.ts` - Add optional `hiringManager?: string`
3. `server/src/applications/dto/update-application.dto.ts` - Add optional `hiringManager?: string`
4. `client/src/services/applications.ts` - Add `hiringManager?: string` to Application, CreateApplicationDto, UpdateApplicationDto interfaces

**Prisma schema change:**
```prisma
model Application {
  // ... existing fields
  hiringManager String?  // NEW: optional field for cover letter personalization
}
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Placeholder detection | Custom parsing | Regex `/\{\{(\w+)\}\}/g` | Standard, reliable, zero dependencies |
| Multi-block substitution | Multiple loops | `map` over body array | Clean, functional approach |

**Key insight:** String replacement with regex is a solved problem - no library needed.

## Common Pitfalls

### Pitfall 1: Case-Sensitive Replacement
**What goes wrong:** `{{Company}}` or `{{COMPANY}}` not replaced
**Why it happens:** Regex is case-sensitive by default
**How to avoid:** Use exact case `{{company}}` as specified in D-02. If case-insensitive needed later, use `/\{\{(?i)company(?-i)\}\}/g`
**Warning signs:** User reports placeholders not being replaced

### Pitfall 2: Not Handling Missing Values Object Keys
**What goes wrong:** `values?.company` throws if values is undefined
**Why it happens:** Calling code passes partial objects
**How to avoid:** Use `values.company || '{{company}}'` pattern - this handles undefined, null, and empty string

### Pitfall 3: Modifying Original Content Object
**What goes wrong:** Side effect - original CoverLetterContent mutated
**Why it happens:** Direct mutation in replaceInString
**How to avoid:** Always return new object; use immutable patterns with `.map()` for arrays

## Code Examples

### Extracting Values from Application (Calling Code Pattern)

```typescript
// Example: Phase 125 or 126 calling the utility
import { substitutePlaceholders } from '@/features/coverLetters/utils/substitutePlaceholders';
import type { CoverLetterContent } from '@/features/coverLetters/types/coverLetter';

interface PersonalizationValues {
  company: string;
  jobTitle: string;
  hiringManager: string;
}

function getPersonalizationValues(application: ApplicationWithJob): PersonalizationValues {
  return {
    company: application.job.company,
    jobTitle: application.job.title,  // D-07: Job.title maps to jobTitle
    hiringManager: application.hiringManager || '',
  };
}

function getSubstitutedContent(
  coverLetterContent: CoverLetterContent,
  application: ApplicationWithJob
): CoverLetterContent {
  const values = getPersonalizationValues(application);
  return substitutePlaceholders(coverLetterContent, values);
}
```

### Type Definition for PersonalizationValues

```typescript
// client/src/features/coverLetters/types/personalization.d.ts
export interface PersonalizationValues {
  company: string;
  jobTitle: string;
  hiringManager: string;
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Plain text cover letters | Structured JSON blocks with placeholders | Phase 120 | Enables dynamic personalization |
| Hard-coded company names | Template placeholders | Phase 124 | Enables reuse across applications |

**No relevant deprecations for this phase.**

## Open Questions

None - all decisions locked in CONTEXT.md.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest (project default) |
| Config file | `client/vitest.config.ts` |
| Quick run command | `cd client && npx vitest run src/features/coverLetters/utils --reporter=dot` |
| Full suite command | `cd client && npx vitest run --reporter=dot` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| PER-01 | Replaces {{company}} with value | unit | `npx vitest run utils/substitutePlaceholders.test.ts` | NO - need to create |
| PER-02 | Replaces {{jobTitle}} with value | unit | same | NO - need to create |
| PER-03 | Falls back to "Hiring Manager" when blank | unit | same | NO - need to create |

### Sampling Rate
- **Per task commit:** Run affected test file only
- **Per wave merge:** Full suite
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `client/src/features/coverLetters/utils/substitutePlaceholders.ts` - main utility
- [ ] `client/src/features/coverLetters/utils/__tests__/substitutePlaceholders.test.ts` - unit tests
- [ ] `client/src/features/coverLetters/types/personalization.d.ts` - PersonalizationValues type
- [ ] Framework install: Vitest already installed (detected in existing test files)

## Sources

### Primary (HIGH confidence)
- `server/prisma/schema.prisma` - Application model structure
- `server/src/applications/dto/create-application.dto.ts` - DTO pattern
- `server/src/applications/dto/update-application.dto.ts` - DTO pattern
- `client/src/features/coverLetters/types/coverLetter.d.ts` - CoverLetterContent type
- `client/src/services/applications.ts` - Client-side Application type

### Secondary (MEDIUM confidence)
- Vitest testing patterns from `client/src/features/resumes/utils/clientMatcher.test.ts`

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - no external dependencies needed
- Architecture: HIGH - locked decisions from CONTEXT.md
- Pitfalls: MEDIUM - based on common TypeScript/regex patterns

**Research date:** 2026-03-22
**Valid until:** 2026-04-22 (30 days - stable domain)
