# Phase 53: Canonical Analysis Contract & Orchestration - Research

**Researched:** 2026-03-06
**Domain:** Canonical saved-job analysis contract, NestJS orchestration, shared schema, parity testing
**Confidence:** HIGH

## User Constraints

No phase-specific `CONTEXT.md` exists for Phase 53, so there are no additional locked decisions beyond roadmap and requirements scope.

## Summary

Phase 53 should converge saved-job analysis onto one server contract and one orchestration path, not just one UI entry point. The codebase already exposes the target endpoint at `GET /jobs/:id/analysis`, but the actual orchestration is duplicated between `JobsService.analyzeJob()` and `ParserService.analyzeSavedJobDescription()`, while the legacy client path still remaps responses into a second compatibility shape. That is the drift source to remove first.

Use the existing stack and patterns already present in the repo: NestJS provider composition, Prisma reads, `ParserService` as the pure analysis engine, RTK Query for the canonical client fetch, and shared `zod` schemas in `shared/` for cross-tier contract ownership. Do not add new infrastructure, a second analysis engine, or a second long-term client state path for saved-job analysis.

**Primary recommendation:** Make `GET /jobs/:id/analysis` the only canonical saved-job analysis contract, extract all saved-job loading/orchestration into one Nest provider, and define one shared `zod` schema for the response that both canonical and migration-only routes must return unchanged.

## Standard Stack

### Core

- [HIGH] Use **NestJS controller -> provider/service -> pure engine** layering. Nest providers are the standard composition point for business logic and dependency injection. Source: Nest providers docs. <https://docs.nestjs.com/providers>
- [HIGH] Use **Prisma** for all saved job and profile reads. The current code already loads the saved job plus work history, projects, skills, education, training, and bullets from Prisma-backed services in both duplicated paths. Codebase evidence:
  [jobs.service.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/jobs/jobs.service.ts)
  [parser.service.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/parser/parser.service.ts)
- [HIGH] Keep **`ParserService.analyzeJobDescription()`** as the scoring engine. It is already the deterministic pure function that turns `jobDescription + profile + library` into the enriched analysis payload. Codebase evidence:
  [parser.service.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/parser/parser.service.ts)
- [HIGH] Define the canonical response contract in **shared `zod` schema files** under `shared/src/`, following the existing resume schema pattern. Codebase evidence:
  [resumes.schema.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/shared/src/resumes.schema.ts)
  [resumes.dto.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/resumes.dto.ts)
- [HIGH] Use **`createZodDto`** and **`ZodValidationPipe`** where request DTOs exist. This is the repo’s established shared-contract validation pattern and is directly supported by `nestjs-zod`. Sources:
  <https://github.com/BenLorantfy/nestjs-zod#readme>
  [resumes.controller.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/resumes.controller.ts)
- [HIGH] Use **RTK Query `jobsApi.getJobAnalysis`** as the canonical client fetch for saved-job analysis. The endpoint already exists and matches the roadmap target. Codebase evidence:
  [jobsApi.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/jobs/jobsApi.ts)

### Standard Implementation Choice

- [HIGH] Add **`shared/src/analysis.schema.ts`** with one canonical analysis schema and infer both server and client types from it.
- [HIGH] Add a dedicated Nest provider such as **`JobAnalysisOrchestratorService`** or equivalent naming under the jobs/analysis domain. Its only responsibility should be: load saved job + load user profile snapshot + load bullet library + delegate to `ParserService.analyzeJobDescription()`.
- [HIGH] Make **`JobsService.analyzeJob()`** call that orchestrator.
- [HIGH] Reduce **`POST /parser/analyze`** to a migration-only delegator to the same orchestrator or the same jobs analysis service, with no response remapping.
- [MEDIUM] If client compatibility is still needed during migration, keep the adapter at the edge and one-way only. The canonical payload must stay unchanged; compatibility fields must not redefine canonical semantics.

### Testing Stack

- [HIGH] Use existing **Jest** server tests for contract parity and deterministic orchestration checks.
- [HIGH] Prefer **explicit fixtures and deep equality assertions** over snapshot-only tests for score semantics. This is a codebase-fit recommendation: the contract includes semantic fields like `score`, `matchType`, `gapType`, and `breakdown`, where explicit assertions are less fragile than broad snapshots.
- [HIGH] Keep existing service-level deterministic engine tests in place and add route/service parity coverage on top. Codebase evidence:
  [parser.service.spec.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/parser/__tests__/parser.service.spec.ts)
  [jobs.service.spec.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/jobs/__tests__/jobs.service.spec.ts)

## Architecture Patterns

### 1. Single Canonical Contract

- [HIGH] Treat `GET /jobs/:id/analysis` as the only long-term saved-job analysis contract.
- [HIGH] The response schema must be owned once in `shared/`, then imported everywhere else.
- [HIGH] Every supported route that can still initiate analysis during migration must return that exact schema with the same score semantics.

Why: the codebase currently has a canonical-looking endpoint plus a legacy route-specific compatibility mapper:
[jobs.controller.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/jobs/jobs.controller.ts)
[parser.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/services/parser.ts)

### 2. Thin Controller, Dedicated Orchestrator, Pure Engine

- [HIGH] Keep controllers thin.
- [HIGH] Move saved-job orchestration into one provider.
- [HIGH] Keep the scoring logic in `ParserService.analyzeJobDescription()` pure and reusable.

Use this split:
1. Controller authenticates and passes `jobId`, `userId`.
2. Orchestrator loads persisted inputs.
3. Engine computes the analysis.
4. Contract layer returns the shared schema.

This matches both Nest provider patterns and the existing pure-engine shape already in the parser service.

### 3. Strangler-Fig Migration Seam

- [HIGH] Keep `/parser/analyze` only as a migration seam.
- [HIGH] It must delegate to the canonical path, not own separate analysis behavior.
- [HIGH] The seam may be removed later, but in this phase it must stop defining its own payload shape or orchestration.

This is the correct pattern because the roadmap explicitly says compatibility seams remain migration-only and no longer define separate saved-job analysis behavior.

### 4. Shared Schema, Not Mirrored Interfaces

- [HIGH] Use one shared `zod` schema file for the analysis contract and infer TypeScript types from it.
- [HIGH] Validate request DTOs with `nestjs-zod`.
- [MEDIUM] Parse fixture payloads with the same schema in tests to catch drift before the client does.

Why: the repo already uses this pattern successfully for resumes, while saved-job analysis currently duplicates client contract types separately.

### 5. Deterministic Parity Verification

- [HIGH] Add parity tests around repeated GETs, legacy-route-triggered refreshes, and route-origin transitions for the same saved job.
- [HIGH] Verify **structure parity** and **score semantics parity**.
- [HIGH] Keep fixture setup deterministic so tests assert the same job/profile/library inputs every time.

The analysis engine already has deterministic scoring tests. Phase 53 should extend that discipline to route and orchestration parity.

## Don't Hand-Roll

- [HIGH] Do not hand-roll a second saved-job analysis payload shape. Define one shared schema and reuse it everywhere.
- [HIGH] Do not hand-roll duplicate orchestration in both `JobsService` and `ParserService`. There should be one saved-job orchestration provider.
- [HIGH] Do not hand-roll client-side compatibility remapping as a permanent behavior. The current `mapKeywordAnalysis()` compatibility layer is migration-only, not the canonical contract.
- [HIGH] Do not hand-roll a second fetch/state model for canonical saved-job analysis. Use `jobsApi.getJobAnalysis` for the canonical path.
- [HIGH] Do not hand-roll new infrastructure such as queues, microservices, or external AI APIs. This is explicitly out of scope in requirements.
- [HIGH] Do not hand-roll mirrored TS interfaces separately on server and client when the repo already has `shared/` + `zod` for this problem.
- [MEDIUM] Do not hand-roll snapshot-only parity tests as the primary oracle for score semantics. Use explicit semantic assertions first, snapshots only as supplemental visibility if needed.

## Common Pitfalls

- [HIGH] **Controller-level convergence without service-level convergence.**
  The codebase already has the target GET route, but the orchestration is still duplicated underneath it. If Phase 53 only rewires routes, drift remains.
- [HIGH] **Leaving the legacy parser mapper in charge of semantics.**
  `client/src/services/parser.ts` synthesizes fields like `coverageScore`, `matchedKeywords`, `missingKeywords`, and `bulletSuggestions` from richer payloads. That is acceptable only as a temporary adapter. It must not remain the definition of saved-job analysis semantics.
- [HIGH] **Changing score semantics while converging orchestration.**
  Phase 53 is a contract-orchestration phase. Recommendation-quality upgrades belong later. Keep `ParserService.analyzeJobDescription()` behavior stable while moving the orchestration boundary.
- [HIGH] **Introducing a second shared-state/cache path.**
  The client already has both RTK Query and TanStack Query in the app. For saved-job analysis, Phase 53 should not expand cache divergence. Keep the canonical analysis fetch on RTK Query’s existing jobs API.
- [HIGH] **Testing only one route origin.**
  Success requires parity when the same job is fetched repeatedly, refreshed, or reached through old and new entry paths.
- [HIGH] **Using migration seams as permanent product seams.**
  The roadmap explicitly rejects a long-term parallel legacy analysis behavior. Migration seams may exist temporarily, but they cannot keep custom logic.
- [MEDIUM] **Validating only request bodies and not the shared response contract.**
  The repo’s request validation pattern is established; the missing discipline here is response-contract ownership. Parse fixtures or service outputs with the shared analysis schema in tests.

## Code Examples

### Shared Contract Schema

```ts
// shared/src/analysis.schema.ts
import { z } from 'zod';

export const AnalysisMatchTypeSchema = z.enum([
  'exact',
  'expanded',
  'phrase_exact',
  'phrase_partial',
  'implied',
]);

export const AnalysisGapTypeSchema = z.enum([
  'direct_missing',
  'phrase_gap',
  'implied_recommendation',
]);

export const JobAnalysisSchema = z.object({
  score: z.number().int().min(0).max(100),
  summary: z.string(),
  matched: z.array(z.object({
    canonicalId: z.string(),
    score: z.number(),
    isPriority: z.boolean(),
    category: z.string(),
    matchType: AnalysisMatchTypeSchema.optional(),
  })),
  missing: z.array(z.object({
    canonicalId: z.string(),
    isPriority: z.boolean(),
    category: z.string(),
    gapType: AnalysisGapTypeSchema.optional(),
  })),
  suggestions: z.array(z.object({
    id: z.string(),
    keyword: z.string(),
    category: z.string(),
    action: z.string(),
    title: z.string(),
    description: z.string(),
    metadata: z.record(z.string(), z.string().optional()),
  })),
  breakdown: z.array(z.object({
    id: z.string(),
    title: z.string(),
    kind: z.enum(['matched', 'missing', 'advisory']),
    items: z.array(z.object({
      canonicalId: z.string(),
      category: z.string(),
      title: z.string(),
      scoreContribution: z.number(),
    })),
  })),
}).strict();

export type JobAnalysis = z.infer<typeof JobAnalysisSchema>;
```

### Canonical Orchestrator Split

```ts
// server/src/jobs/job-analysis-orchestrator.service.ts
@Injectable()
export class JobAnalysisOrchestratorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly bulletsService: BulletsService,
    private readonly parserService: ParserService,
  ) {}

  async analyzeSavedJob(jobId: string, userId: string) {
    const job = await this.prisma.job.findFirst({ where: { id: jobId, userId } });
    if (!job?.jobDescription) return null;

    const [workHistories, projects, skills, education, training, bullets] = await Promise.all([
      this.prisma.workHistory.findMany({ where: { userId } }),
      this.prisma.project.findMany({ where: { userId } }),
      this.prisma.skill.findMany({ where: { userId } }),
      this.prisma.education.findMany({ where: { userId } }),
      this.prisma.training.findMany({ where: { userId } }),
      this.bulletsService.findAll(userId),
    ]);

    return this.parserService.analyzeJobDescription(
      job.jobDescription,
      { workHistories, projects, skills, education, training },
      { bullets: bullets.map((bullet) => ({ id: bullet.id, text: bullet.text })) },
    );
  }
}
```

### Migration Seam Delegation

```ts
// server/src/parser/parser.controller.ts
@Post('analyze')
async analyzeJobDescription(@Request() req, @Body() body: AnalyzeJobDescriptionDto) {
  return this.jobAnalysisOrchestratorService.analyzeSavedJob(body.jobId, req.user.id);
}
```

### Contract Parity Test

```ts
it('returns identical saved-job analysis across canonical fetches and legacy route origin', async () => {
  const firstGet = await jobsService.analyzeJob('job-123', 'user-123');
  const legacyPost = await parserController.analyzeJobDescription(req, { jobId: 'job-123' });
  const secondGet = await jobsService.analyzeJob('job-123', 'user-123');

  expect(JobAnalysisSchema.parse(firstGet)).toEqual(firstGet);
  expect(legacyPost).toEqual(firstGet);
  expect(secondGet).toEqual(firstGet);
  expect(secondGet?.score).toBe(firstGet?.score);
  expect(secondGet?.breakdown).toEqual(firstGet?.breakdown);
});
```

## Sources

### Official Docs

- NestJS Providers: <https://docs.nestjs.com/providers>
- NestJS Pipes: <https://docs.nestjs.com/pipes>
- RTK Query `createApi`: <https://redux-toolkit.js.org/rtk-query/api/createApi>
- RTK Query response customization: <https://redux-toolkit.js.org/rtk-query/usage/customizing-queries#customizing-query-responses-with-transformresponse>
- `nestjs-zod` README: <https://github.com/BenLorantfy/nestjs-zod#readme>
- Zod docs: <https://zod.dev/>
- Zod JSON Schema docs: <https://zod.dev/json-schema>

### Codebase Evidence

- Canonical GET route already exists:
  [jobs.controller.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/jobs/jobs.controller.ts)
- Current duplicate orchestration paths:
  [jobs.service.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/jobs/jobs.service.ts)
  [parser.service.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/parser/parser.service.ts)
- Legacy migration seam:
  [parser.controller.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/parser/parser.controller.ts)
  [parser.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/services/parser.ts)
- Canonical client query already exists:
  [jobsApi.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/jobs/jobsApi.ts)
- Legacy parse route still exists:
  [ParseJDPage.tsx](/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/pages/ParseJDPage.tsx)
  [JDParser.tsx](/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/components/parser/JDParser.tsx)
- Existing shared-schema precedent:
  [resumes.schema.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/shared/src/resumes.schema.ts)
  [resumes.dto.ts](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/resumes.dto.ts)

## What Might I Have Missed?

- [MEDIUM] I did not find a phase-local `CONTEXT.md`, so there may be no extra user decisions yet.
- [MEDIUM] I did not find an existing shared analysis schema or response serializer layer; the recommendation assumes Phase 53 will introduce that contract ownership explicitly.
- [HIGH] I found enough codebase and official-doc evidence to recommend the architecture confidently without adding new libraries.
