# Phase 136: Smart Defaults Engine - Research

**Researched:** 2026-03-25
**Domain:** Job-keyword matching utility functions and user defaults persistence
**Confidence:** HIGH

## Summary

Phase 136 is a foundation phase producing pure utility functions for job-keyword matching and a Prisma model for persisting last-used selections. All decisions are locked in CONTEXT.md - research confirms these decisions are well-suited to the existing NestJS/Prisma stack. No new npm packages are needed. The phase produces server-side infrastructure consumed by later phases (137, 138) via hooks.

**Primary recommendation:** Follow the locked decisions verbatim - the tokenized substring matching algorithm is appropriate for a foundation phase (fast, predictable, no external AI dependency).

---

## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** New `UserResumeDefaults` Prisma model with `userId` (unique), `skillIds` (String[]), `projectIds` (String[]), `bulletIds` (String[]), `updatedAt`
- **D-02:** Use existing `Job.keywords[]` field - no new extraction logic in this phase
- **D-03:** Tokenized substring match - case-insensitive, split on whitespace/punctuation, match if any keyword token is substring of any content token
- **D-04:** When no job selected, all work history bullets included by default (return all bulletIds)
- **D-05:** When no job selected, all projects included by default (return all projectIds)
- **D-06:** No UI, no React hooks in this phase

### Claude's Discretion

- Service module organization within `server/src/` - following established patterns
- Testing strategy for pure matching functions

### Deferred Ideas (OUT OF SCOPE)

- None - discussion stayed within phase scope

---

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| DEF-01 | Last-used selections persisted and pre-selected on return | `UserResumeDefaults` model with upsert pattern in `saveLastUsedSelections()` |
| DEF-02 | Skills matching job keywords highlighted when job selected | `matchSkillsByKeywords()` returns `highlighted: skillId[]` |
| DEF-03 | Bullets matching job keywords highlighted when job selected | `matchBulletsByKeywords()` returns `highlighted: bulletId[]` |
| DEF-04 | All work history bullets included when no job selected | Default-all logic in `matchBulletsByKeywords()` when `jobKeywords` is empty |
| DEF-05 | All projects included when no job selected | Default-all logic in project selection when no job selected |

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @prisma/client | 6.19.2 | Database ORM | Already in use |
| NestJS | 11.1.14 | Server framework | Already in use |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Jest | 30.2.0 | Unit testing | Already in devDependencies |

**No new packages required** - all requirements satisfied with existing stack.

---

## Architecture Patterns

### Recommended Project Structure

```
server/src/
├── smart-defaults/
│   ├── smart-defaults.module.ts      # Module registration
│   ├── smart-defaults.service.ts    # Pure matching + storage functions
│   └── smart-defaults.service.spec.ts # Unit tests
```

### Pattern 1: NestJS Service with Prisma

**What:** Standard NestJS injectable service using PrismaService for data access
**When to use:** All server-side data operations in this codebase
**Example:**
```typescript
// Source: skills.service.ts pattern
@Injectable()
export class SmartDefaultsService {
  constructor(private prisma: PrismaService) {}

  async getLastUsedSelections(userId: string) {
    return this.prisma.userResumeDefaults.findUnique({
      where: { userId },
    });
  }
}
```

### Pattern 2: Upsert for User-Scoped Defaults

**What:** Single-row-per-user upsert pattern for user-level settings
**When to use:** When a user should have exactly one defaults record
**Example:**
```typescript
// Source: derived from User model relationship pattern
await this.prisma.userResumeDefaults.upsert({
  where: { userId },
  create: { userId, skillIds: [], projectIds: [], bulletIds: [] },
  update: { skillIds, projectIds, bulletIds, updatedAt: new Date() },
});
```

### Pattern 3: Pure Matching Functions

**What:** Stateless functions that take input data and return computed results
**When to use:** Keyword matching logic that doesn't need database access
**Example:**
```typescript
// Source: CONTEXT.md D-03
function matchSkillsByKeywords(skills: Skill[], jobKeywords: string[]): { highlighted: string[] } {
  if (!jobKeywords || jobKeywords.length === 0) {
    return { highlighted: [] }; // No highlighting when no job
  }
  // Tokenized substring match
  const keywordTokens = tokenizeKeywords(jobKeywords);
  const highlighted = skills
    .filter(skill => keywordTokens.some(token =>
      tokenizeContent(skill.name).some(contentToken =>
        contentToken.includes(token)
      )
    ))
    .map(skill => skill.id);
  return { highlighted };
}
```

### Pattern 4: Tokenized Substring Match

**What:** Case-insensitive tokenized substring matching algorithm
**When to use:** Keyword-to-content matching per D-03
**Algorithm:**
1. Lowercase both keyword and content
2. Split on whitespace and punctuation
3. Match if any keyword token is substring of any content token

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Keyword extraction | Custom extraction from job description | Reuse `Job.keywords[]` already populated by parser | Already done in prior phases |
| User settings persistence | Custom JSON file storage | `UserResumeDefaults` Prisma model | Type-safe, queryable, consistent with codebase |
| Highlight identification | Return full objects | Return ID arrays (`highlighted: string[]`) | Lightweight, caller fetches full objects if needed |

**Key insight:** This phase is intentionally minimal - later phases (137, 138) handle UI and Redux wiring. The matching algorithm is intentionally simple (substring) not semantic - future LLM ranking is deferred to FUT-01.

---

## Common Pitfalls

### Pitfall 1: Empty Keywords Array
**What goes wrong:** If `Job.keywords` is `null` or `undefined` instead of empty array, matching throws or behaves unexpectedly
**Why it happens:** Prisma JSON field can be `null` on older records
**How to avoid:** Normalize to empty array at function entry: `const keywords = jobKeywords ?? []`
**Warning signs:** `Cannot read property 'length' of null` errors in logs

### Pitfall 2: Returning All IDs Instead of Highlighted
**What goes wrong:** Confusing default-all behavior (DEF-04, DEF-05) with keyword highlighting
**Why it happens:** Default-all means "include everything when no job selected" - not "everything matches keywords"
**How to avoid:** `matchSkillsByKeywords`/`matchBulletsByKeywords` return `highlighted: string[]` (matched IDs) - NOT `included: string[]`. Separate functions handle inclusion logic in later phases.

### Pitfall 3: Forgetting Ownership Check
**What goes wrong:** User A could access User B's defaults
**Why it happens:** Prisma unique constraint on `userId` but no application-level check
**How to avoid:** Always pass `userId` to service methods - Prisma queries use `userId` filter

### Pitfall 4: Mutating Input Arrays
**What goes wrong:** Side effects when caller reuses input arrays
**Why it happens:** In-place array mutations during tokenization
**How to avoid:** Always create new arrays: `return text.toLowerCase().split(/[\s\p{P}]+/u)`

---

## Code Examples

### Tokenization Function
```typescript
// Source: derived from D-03 matching algorithm
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[\s\p{P}]+/u)
    .filter(token => token.length > 0);
}
```

### Skill Matching
```typescript
// Source: CONTEXT.md D-03
function matchSkillsByKeywords(
  skills: Array<{ id: string; name: string }>,
  jobKeywords: string[]
): { highlighted: string[] } {
  if (!jobKeywords?.length) {
    return { highlighted: [] };
  }

  const keywordTokens = jobKeywords.flatMap(tokenize);
  const highlighted = skills
    .filter(skill =>
      tokenize(skill.name).some(contentToken =>
        keywordTokens.some(keywordToken =>
          contentToken.includes(keywordToken)
        )
      )
    )
    .map(skill => skill.id);

  return { highlighted };
}
```

### Bullet Matching
```typescript
// Source: CONTEXT.md D-03
function matchBulletsByKeywords(
  bullets: Array<{ id: string; text: string }>,
  jobKeywords: string[]
): { highlighted: string[] } {
  // Same algorithm as skill matching, applied to bullet.text
  if (!jobKeywords?.length) {
    return { highlighted: [] };
  }

  const keywordTokens = jobKeywords.flatMap(tokenize);
  const highlighted = bullets
    .filter(bullet =>
      tokenize(bullet.text).some(contentToken =>
        keywordTokens.some(keywordToken =>
          contentToken.includes(keywordToken)
        )
      )
    )
    .map(bullet => bullet.id);

  return { highlighted };
}
```

### Defaults Upsert
```typescript
// Source: derived from User model pattern
async saveLastUsedSelections(
  userId: string,
  selections: { skillIds: string[]; projectIds: string[]; bulletIds: string[] }
) {
  return this.prisma.userResumeDefaults.upsert({
    where: { userId },
    create: {
      userId,
      skillIds: selections.skillIds,
      projectIds: selections.projectIds,
      bulletIds: selections.bulletIds,
    },
    update: {
      skillIds: selections.skillIds,
      projectIds: selections.projectIds,
      bulletIds: selections.bulletIds,
      updatedAt: new Date(),
    },
  });
}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Per-resume selections | Global last-used defaults | Phase 136 | DEF-01 satisfied by separate UserResumeDefaults |
| Manual selection only | Keyword auto-highlighting | Phase 136 | DEF-02, DEF-03 foundation laid |

**Deprecated/outdated:**
- None relevant to this phase

---

## Open Questions

1. **How does Phase 137 access these functions?**
   - What we know: Phase 137 needs `getLastUsedSelections()` to pre-populate Quick Setup form
   - What's unclear: Whether Phase 137 imports directly from `SmartDefaultsService` or accesses via a controller endpoint
   - Recommendation: Create a controller endpoint (`GET /users/me/defaults`, `PUT /users/me/defaults`) to keep Phase 137 decoupled

2. **Should `UserResumeDefaults` be created automatically on user signup?**
   - What we know: `upsert` creates the record on first save
   - What's unclear: Whether first-time users need empty defaults pre-populated
   - Recommendation: No pre-population needed - upsert handles creation on first save

---

## Environment Availability

> Step 2.6: SKIPPED (no external dependencies beyond existing server stack)

The phase uses only existing server infrastructure:
- Prisma (already configured)
- NestJS (already configured)
- No new CLI tools, databases, or external services required

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Jest 30.2.0 |
| Config file | `server/jest.config.js` or `jest.config.ts` (if exists) |
| Quick run command | `npm test -- --testPathPattern=smart-defaults` |
| Full suite command | `npm test` |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| DEF-01 | saveLastUsedSelections persists selections | unit | `npm test -- smart-defaults.service.spec.ts -t "saveLastUsedSelections"` | Need to create |
| DEF-01 | getLastUsedSelections retrieves persisted | unit | `npm test -- smart-defaults.service.spec.ts -t "getLastUsedSelections"` | Need to create |
| DEF-02 | matchSkillsByKeywords returns matching IDs | unit | `npm test -- smart-defaults.service.spec.ts -t "matchSkillsByKeywords"` | Need to create |
| DEF-03 | matchBulletsByKeywords returns matching IDs | unit | `npm test -- smart-defaults.service.spec.ts -t "matchBulletsByKeywords"` | Need to create |
| DEF-04 | All bullets returned when no job selected | unit | `npm test -- smart-defaults.service.spec.ts -t "no-job-default"` | Need to create |
| DEF-05 | All projects returned when no job selected | unit | `npm test -- smart-defaults.service.spec.ts -t "no-job-default"` | Need to create |

### Sampling Rate
- **Per task commit:** `npm test -- --testPathPattern=smart-defaults --passWithNoTests`
- **Per wave merge:** `npm test`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `server/src/smart-defaults/smart-defaults.service.spec.ts` - covers DEF-01, DEF-02, DEF-03, DEF-04, DEF-05
- [ ] `server/src/smart-defaults/smart-defaults.service.ts` - main service implementation
- [ ] `server/src/smart-defaults/smart-defaults.module.ts` - module registration
- [ ] `server/prisma/schema.prisma` - add `UserResumeDefaults` model
- Framework install: Jest 30.2.0 already in devDependencies

*(If no gaps: "None — existing test infrastructure covers all phase requirements")*

---

## Sources

### Primary (HIGH confidence)
- CONTEXT.md - locked implementation decisions
- REQUIREMENTS.md - DEF-01 through DEF-05 requirements
- STATE.md - accumulated project decisions
- `server/prisma/schema.prisma` - existing Prisma models and patterns
- `server/src/skills/skills.service.ts` - NestJS service pattern
- `server/src/jobs/jobs.service.ts` - Prisma JSON field handling (keywords)
- `server/src/bullets/bullets.service.ts` - ownership check patterns

### Secondary (MEDIUM confidence)
- None required - locked decisions eliminate need for alternatives research

### Tertiary (LOW confidence)
- None

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - existing NestJS/Prisma stack confirmed
- Architecture: HIGH - locked decisions + established patterns
- Pitfalls: HIGH - identified from existing codebase patterns

**Research date:** 2026-03-25
**Valid until:** 2026-04-24 (30 days - stable domain)
