# Architecture: v3.1 Analysis Convergence & Upgrade

**Domain:** Analysis Convergence, Match UX, Engine Upgrade
**Researched:** 2026-03-06
**Scope:** Resume Hub v3.1 milestone architecture, specific to the current Vite + React 19 client, NestJS + Prisma server, and existing analysis split across `jobs` and `parser` paths.

## Current Repo Shape

The app already has two analysis entry points backed by the same core engine:

1. `client/src/pages/JobDetailPage.tsx`
   Uses `client/src/features/jobs/components/JobAnalysisView.tsx`
   Fetches `GET /jobs/:id/analysis` via `client/src/features/jobs/jobsApi.ts`

2. `client/src/pages/ParseJDPage.tsx`
   Uses `client/src/hooks/useJDParser.ts` + `client/src/services/parser.ts` + `client/src/components/parser/JDParser.tsx`
   Calls `POST /parser/analyze`

On the server, both routes already end up in `ParserService`:

1. `server/src/jobs/jobs.controller.ts` -> `JobsService.analyzeJob()`
2. `server/src/parser/parser.controller.ts` -> `ParserService.analyzeSavedJobDescription()`

This means the engine is mostly converged already, but the orchestration and UI contracts are not:

- The `jobs` path exposes the richer v3.0 explainable payload.
- The legacy `parser` path still maps that payload into a compatibility shape with `coverageScore`, `matchedKeywords`, `missingKeywords`, `responsibilities`, and `bulletSuggestions`.
- The client therefore maintains two analysis contracts and two presentation systems for the same job.

## Recommended Integration Strategy

Make `job analysis` a first-class feature boundary centered on the existing `GET /jobs/:id/analysis` contract, then treat the legacy parser route and page as temporary adapters until the UX fully converges.

The clean integration point is:

- Canonical server entry point: `JobsController` / `JobsService.analyzeJob`
- Canonical client data contract: `JobAnalysis` in `client/src/features/jobs/jobsApi.ts`
- Canonical shared UI surface: a new analysis feature module that both `/jobs/:id` and `/jobs/:id/parse` can render during transition

Do not build a second engine or a second analysis DTO for v3.1. The milestone should remove duplication around orchestration and presentation, not add another compatibility layer.

## Integration Points

### Server

**Primary integration point:** `server/src/jobs/jobs.service.ts`

Why:

- It already owns the authenticated job resource.
- It already gathers the full user profile and bullet library.
- It already exposes the richer analysis payload consumed by `JobAnalysisView`.

**Convergence recommendation:**

- Introduce a private analysis assembly method inside `JobsService` or a dedicated application-layer service such as `JobAnalysisService`.
- Move the duplicated profile + library loading currently split between `JobsService.analyzeJob()` and `ParserService.analyzeSavedJobDescription()` into that shared assembly point.
- Keep `ParserService` focused on engine behavior: keyword extraction, phrase evidence, implied recommendations, scoring, and suggestion generation.

**Transitional compatibility:**

- Keep `POST /parser/analyze` for one milestone as an alias if needed for safe rollout.
- Re-implement that controller as a thin delegate to the canonical jobs-side orchestration so the old path no longer owns any separate data loading behavior.
- After client migration, remove the parser controller and its client service.

### Client

**Primary integration point:** `client/src/features/jobs`

Why:

- It already owns job fetches and the richer analysis contract.
- `JobAnalysisView.tsx` already contains the explainable v3.0 UX.
- Resume builder integrations already depend on suggestions emitted by this flow.

**Convergence recommendation:**

- Create a dedicated feature boundary under `client/src/features/analysis` or expand `client/src/features/jobs` to own all job-analysis surfaces.
- Replace `useJDParser` + `services/parser.ts` + `components/parser/*` with shared hooks/components built on `useGetJobAnalysisQuery`.
- Keep `ParseJDPage.tsx` only as a route compatibility shell during migration.

### UX Surfaces That Must Stay Aligned

These surfaces should render from the same source of truth:

- `JobDetailPage` analysis tab
- `/jobs/:id/parse` route
- Job-detail CTA buttons that currently split "Parse JD Keywords" and "Build Resume"
- Resume builder deep-link actions from analysis suggestions
- Navigation matching in `client/src/components/navigation/navigationModel.ts`

If these continue to use different components or different response shapes, the milestone will ship visual convergence only on one surface and drift will return quickly.

## New vs Modified Components

### New Components Recommended

| Component | Type | Responsibility |
|-----------|------|----------------|
| `JobAnalysisScreen` | Client container | Shared screen used by both job detail analysis tab and legacy parse route during transition. |
| `useJobAnalysis` | Client hook | Thin wrapper around `useGetJobAnalysisQuery`, centralizes empty/error/loading handling. |
| `JobAnalysisService` or private `JobsService` helper | Server app-layer orchestration | Loads job, profile, bullets, and calls `ParserService`. Eliminates duplicated orchestration. |
| `AnalysisRouteRedirect` or route-state helper | Client routing utility | Redirects `/jobs/:id/parse` to the canonical analysis surface without breaking old links. |

### Components to Modify

| Component | Change |
|-----------|--------|
| `client/src/pages/JobDetailPage.tsx` | Make analysis the canonical in-app surface; preserve tab or move to dedicated shared analysis screen. |
| `client/src/pages/ParseJDPage.tsx` | Stop using legacy parser hook; render the shared analysis screen or redirect into `/jobs/:id?tab=analysis`. |
| `client/src/features/jobs/components/JobAnalysisView.tsx` | Likely split into smaller presentational sections so it can power both full-page and embedded layouts cleanly. |
| `client/src/features/jobs/jobsApi.ts` | Remains canonical analysis contract; may add helper selectors but should not add a second DTO. |
| `client/src/services/parser.ts` | Deprecate, then remove after migration. |
| `client/src/hooks/useJDParser.ts` | Deprecate, then remove after migration. |
| `client/src/components/parser/JDParser.tsx` | Remove or replace with a lightweight compatibility wrapper. |
| `client/src/components/parser/KeywordAnalysis.tsx` | Remove once legacy summary chips are absorbed into the shared analysis view. |
| `server/src/jobs/jobs.service.ts` | Extract shared analysis orchestration. |
| `server/src/parser/parser.controller.ts` | Convert to alias behavior or retire. |
| `server/src/parser/parser.service.ts` | Keep as engine core; upgrade internals here after contract convergence. |

## Data-Flow Changes

### Current Flow

**Entry point A:**

`JobDetailPage` -> `useGetJobAnalysisQuery(job.id)` -> `GET /jobs/:id/analysis` -> `JobsService.analyzeJob()` -> `ParserService.analyzeJobDescription()`

**Entry point B:**

`ParseJDPage` -> `useJDParser()` -> `services/parser.ts` -> `POST /parser/analyze` -> `ParserService.analyzeSavedJobDescription()` -> `ParserService.analyzeJobDescription()`

Problems:

- Two client fetch stacks
- Two client DTOs
- Two loading/error/empty-state implementations
- Two server orchestration paths to gather the same job + profile context

### Target Flow

All entry points should become:

`route/surface` -> `useJobAnalysis(jobId)` -> `useGetJobAnalysisQuery(jobId)` -> `GET /jobs/:id/analysis` -> `JobAnalysisService`/shared `JobsService` helper -> `ParserService.analyzeJobDescription()`

This preserves the current engine boundary while eliminating duplicated app-layer behavior.

### Persistence and Cache Implications

- Keep `job.keywords` as the fast, persisted keyword-highlighting source generated on job create/update.
- Treat full explainable analysis as computed-on-read for v3.1; do not add database persistence for analysis output in the same milestone unless performance proves it necessary.
- Continue invalidating analysis from the existing `Job` tag family in RTK Query when jobs mutate.

This is the safest build because it avoids schema changes while convergence work is underway.

## UX Alignment Recommendation

The safest product architecture is:

- One canonical analysis layout
- One canonical fetch contract
- One canonical action set

Concretely:

- Keep the analysis tab inside `JobDetailPage` as the primary surface because that page already owns job metadata, edit/delete actions, and the build-resume entry.
- Repoint `/jobs/:id/parse` to that same surface, either by redirect or by rendering the same screen component.
- Remove the separate "Parse JD Keywords" mental model from the UI. Analysis should be presented as part of the job workflow, not a separate tool.

Recommended CTA structure on job detail:

- Primary action: `Build Resume`
- Secondary action: `Open Analysis` only if analysis becomes a distinct full-screen surface
- Otherwise no separate parse button; use the analysis tab as the destination

That keeps the UX aligned with the milestone goal of "one analysis experience" and reduces user confusion around whether parsing and analysis are different systems.

## Safe Engine Upgrade Boundary

Upgrade the engine only behind the already-rich `JobAnalysis` contract. Do not change the user-facing architecture and engine internals in the same first step.

Safe boundary:

- `ParserService.analyzeJobDescription()` can evolve internally
- `JobAnalysis` response shape should remain stable while upgrading scoring logic
- Existing components like `MatchGauge`, `MatchComparison`, `MatchBreakdown`, and suggestion deep-links should continue to render without contract churn

That lets the milestone improve:

- phrase scoring
- suggestion ranking
- summary quality
- gap classification

without destabilizing routes, tabs, or resume-builder actions at the same time.

## Suggested Build Order

### 1. Converge orchestration first

- Extract shared server-side analysis assembly from `JobsService.analyzeJob()` and `ParserService.analyzeSavedJobDescription()`.
- Make `/parser/analyze` delegate to the same orchestration path as `/jobs/:id/analysis`.
- Add server tests proving both endpoints return the same payload while both exist.

Reason:

- This removes hidden duplication before any UI migration.

### 2. Converge client contract second

- Introduce `useJobAnalysis(jobId)` on top of `jobsApi`.
- Rebuild `ParseJDPage` to consume the canonical analysis query instead of `useJDParser`.
- Keep the route alive so bookmarks, tests, and navigation matching do not break yet.

Reason:

- This gives immediate architectural convergence with low user-visible risk.

### 3. Converge UI surfaces third

- Split `JobAnalysisView` into reusable sections if needed.
- Use the same analysis screen in the job detail tab and the parse route.
- Remove or collapse legacy parser-only widgets that exist only because of the old DTO.

Reason:

- At this point both routes already share data and backend behavior, so UI convergence is mostly composition work.

### 4. Upgrade engine behavior fourth

- Improve scoring, phrase handling, recommendation ranking, or summary generation inside `ParserService`.
- Protect with server tests around canonical outputs and client tests around transparency sections and suggestion actions.

Reason:

- Engine changes are safer once the architectural seams are reduced.

### 5. Remove legacy path last

- Delete `client/src/services/parser.ts`
- Delete `client/src/hooks/useJDParser.ts`
- Delete `client/src/components/parser/*` if fully unused
- Remove `POST /parser/analyze` and its tests once no client code references it
- Clean `navigationModel.ts` route matching if `/jobs/:id/parse` is retired

Reason:

- Cleanup should happen only after route compatibility is no longer needed.

## Risks and Guardrails

### Risk: Hidden behavior drift between old and new surfaces

Guardrail:

- Snapshot or assertion-level tests comparing old parse-route output to job-detail analysis output during transition.

### Risk: Resume-builder deep links regress

Guardrail:

- Preserve suggestion metadata fields used by `JobAnalysisView` to build `/resumes/build` URLs with `job`, `resume`, `autoAdd`, `type`, `autoCreate`, and `keyword`.

### Risk: Engine upgrades change the score semantics too early

Guardrail:

- Land engine upgrades after contract convergence and keep the `JobAnalysis` DTO stable.

### Risk: Keyword highlighting diverges from full analysis

Guardrail:

- Keep `job.keywords` for static highlighting until a deliberate follow-up decides whether highlighting should also derive from the richer analysis model.

## Repo-Specific Recommendation

For this repo, the cleanest v3.1 architecture is not a new service stack. It is a convergence refactor:

- `JobsService` owns authenticated job-analysis orchestration
- `ParserService` remains the analysis engine
- `jobsApi` owns the client analysis contract
- a shared analysis screen replaces the current split between `ParseJDPage` and `JobAnalysisView`
- the legacy parser page and endpoint survive only as temporary compatibility shells until migration is complete

That build order gives the milestone one analysis experience, aligned UX surfaces, and a safe place to ship engine upgrades without destabilizing job CRUD, resume builder links, or navigation.

## Sources

- `.planning/PROJECT.md`
- `client/src/pages/JobDetailPage.tsx`
- `client/src/pages/ParseJDPage.tsx`
- `client/src/features/jobs/jobsApi.ts`
- `client/src/features/jobs/components/JobAnalysisView.tsx`
- `client/src/components/parser/JDParser.tsx`
- `client/src/services/parser.ts`
- `client/src/hooks/useJDParser.ts`
- `client/src/components/navigation/navigationModel.ts`
- `server/src/jobs/jobs.controller.ts`
- `server/src/jobs/jobs.service.ts`
- `server/src/parser/parser.controller.ts`
- `server/src/parser/parser.service.ts`
- `server/src/parser/types.ts`
