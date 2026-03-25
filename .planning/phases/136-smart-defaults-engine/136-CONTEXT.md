# Phase 136: Smart Defaults Engine - Context

**Gathered:** 2026-03-25
**Status:** Ready for planning

<domain>
## Phase Boundary

Pure functions for job-keyword matching and last-used selection storage. No React dependencies — this phase produces utility functions and a Prisma model that later phases (137, 138) consume via hooks.

**Deliverables:**
- `UserResumeDefaults` Prisma model for persisting last-used selections
- Pure matching functions: `matchSkillsByKeywords`, `matchBulletsByKeywords`
- Storage functions: `saveLastUsedSelections`, `getLastUsedSelections`
- Default-all logic for when no job is selected

</domain>

<decisions>
## Implementation Decisions

### Storage: UserResumeDefaults Model
- **D-01:** New `UserResumeDefaults` Prisma model with fields:
  - `userId` (unique, one per user)
  - `skillIds` (String[])
  - `projectIds` (String[])
  - `bulletIds` (String[])
  - `updatedAt` (DateTime)
- Rationale: separate from User model (keeps User lean), separate from Resume (DEF-01 implies global "last used" not per-resume)

### Keyword Extraction: Reuse Job.keywords[]
- **D-02:** Use existing `Job.keywords[]` field (already populated by parser/AI extraction in prior phases)
- No new extraction logic in this phase — later phases wire job selection to trigger recomputation
- If `Job.keywords` is empty, skip matching (return all items)

### Matching Algorithm: Tokenized Substring Match
- **D-03:** Case-insensitive tokenized substring matching
  - Lowercase both keyword and content
  - Split keywords on whitespace/punctuation
  - Match if any keyword token is a substring of any content token
- Not semantic/LLM — keeps this foundation phase fast and predictable
- `matchSkillsByKeywords(skills[], jobKeywords[]) → highlighted: skillId[]`
- `matchBulletsByKeywords(bullets[], jobKeywords[]) → highlighted: bulletId[]`

### Default Behavior (No Job Selected)
- **D-04:** When no job is selected, all work history bullets are included by default (return all bulletIds)
- **D-05:** When no job is selected, all projects are included by default (return all projectIds)

### Phase Scope Boundaries
- **D-06:** This phase does NOT produce UI — no visual highlighting, no React hooks
- Visual highlighting (badges/emphasis) is implemented in Phase 138 (Inline Deselection)
- Quick Setup shell and Redux wiring is Phase 137

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `Job.keywords[]` — already populated by `extractJobFields` in parser service
- Existing Prisma models: `User`, `Skill`, `Project`, `WorkHistory`, `Bullet` — new model references these
- Server module pattern (NestJS) for service/repository organization

### Established Patterns
- Prisma schema with `model` keyword, `@relation` for references
- Service layer pattern: `*.service.ts` with pure business logic
- Repository pattern for data access: `*.repository.ts`

### Integration Points
- Phase 137 (Quick Setup Shell): consumes `getLastUsedSelections()` to pre-populate form
- Phase 138 (Inline Deselection): consumes `matchSkillsByKeywords()` and `matchBulletsByKeywords()` for highlighting
- Phase 140 (Smart Defaults Integration): wires job selection to trigger `saveLastUsedSelections()`

</code_context>

<specifics>
## Specific Ideas

No specific code examples cited — foundation phase, standard approaches.

</specifics>

<deferred>
## Deferred Ideas

- None — discussion stayed within phase scope

</deferred>

---

*Phase: 136-smart-defaults-engine*
*Context gathered: 2026-03-25*
