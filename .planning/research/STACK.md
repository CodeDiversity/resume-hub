# Technology Stack: Milestone v3.1 Analysis Convergence & Upgrade

**Project:** Resume Hub  
**Researched:** 2026-03-06  
**Milestone Focus:** Unify analysis entry points and improve the analysis experience without destabilizing the current product foundation.

## Recommendation Summary

The right stack move for v3.1 is mostly **convergence on the existing stack**, not expansion of it.

- Keep the current platform: Vite + React 19, React Router 7, MUI 7, Redux Toolkit Query, NestJS 11, Prisma, PostgreSQL.
- Standardize all job analysis reads and actions on the existing `GET /jobs/:id/analysis` and related jobs flow instead of maintaining both the legacy parser path and the newer job analysis path.
- Reuse the existing deterministic analysis engine foundation (`wink-nlp`, curated parser resources, additive analysis breakdown contracts) for scoring and UX improvements.
- Use the already-installed `zod` / `nestjs-zod` stack to harden shared analysis contracts if the milestone needs stricter request/response validation.
- Avoid adding a second client state library, a second NLP library, external AI APIs, or new infrastructure unless milestone requirements prove a real gap.

## Recommended Stack Additions

### 1. No new library required for the main convergence work

The core milestone can be delivered with what is already installed:

- Client routing and page convergence: `react-router-dom`
- Client server-state fetching and cache invalidation: `@reduxjs/toolkit` RTK Query
- Existing analysis UI system: MUI 7
- Server analysis engine: `wink-nlp`, `wink-eng-lite-web-model`
- Existing validation primitives: `zod`, `nestjs-zod`

This is the preferred path because the main problem is architectural duplication, not missing framework capability.

### 2. Optional internal shared-contract step using existing `zod`

If v3.1 expands the analysis payload meaningfully, use existing `zod` and `nestjs-zod` to define a single analysis contract source rather than continuing to mirror interfaces manually in:

- `server/src/parser/types.ts`
- `client/src/features/jobs/jobsApi.ts`
- `client/src/services/parser.ts`

This is a **technical approach change**, not a library addition.

## Technical Approach Changes Needed

### 1. Retire the legacy parser flow as a first-class architecture path

Current duplication:

- `client/src/pages/JobDetailPage.tsx` uses `JobAnalysisView` and `/jobs/:id/analysis`
- `client/src/pages/ParseJDPage.tsx` uses `useJDParser`
- `client/src/hooks/useJDParser.ts` calls `client/src/services/parser.ts`
- `client/src/services/parser.ts` still posts to `/parser/analyze` and maps the modern payload back into legacy parser-specific fields

For v3.1, the stack should converge on:

- One analysis page/container
- One canonical API read path for analysis results
- One analysis contract
- One set of user actions for recommendations and resume-building handoff

Practical recommendation:

- Keep `/jobs/:id/analysis` as the canonical backend surface
- Treat `/parser/analyze` as compatibility-only during migration, then remove it when downstream requirements allow
- Replace `ParseJDPage` with either:
  - a route alias to the unified analysis page, or
  - a nested route/tab state on the job details experience

### 2. Move analysis UI composition into the jobs feature, not page-specific wrappers

The milestone should prefer a feature-level container such as an analysis workspace component over keeping separate page-level implementations.

Use the current stack to build:

- a shared analysis shell inside `client/src/features/jobs`
- route-driven entry context (`job detail`, `parse`, future `tailoring handoff`) passed as props or route state
- RTK Query-backed refresh/retry behavior in one place

This keeps React 19 and MUI usage unchanged while eliminating divergent UX logic.

### 3. Keep analysis execution server-side and deterministic

The current server already has the right direction for this milestone:

- parser taxonomy/resources
- `wink-nlp` foundation
- deterministic scoring and additive breakdown metadata

v3.1 should continue to improve:

- weighting
- rationale generation
- suggestion ranking
- gap categorization

It should **not** move analysis back into heavy client-side parsing or duplicate business logic in the browser.

### 4. Tighten shared contract discipline around analysis payloads

This milestone increases risk of client/server drift because multiple UI entry points are being unified while analysis behavior changes.

Recommended approach:

- define a canonical analysis schema with existing `zod`
- use `nestjs-zod` or DTO wrappers for server request/response boundaries where appropriate
- generate or centrally export TypeScript types from the shared schema layer if the repo structure allows it
- remove ad hoc compatibility mapping once the unified UI is live

This is more important than adding another library.

### 5. Defer performance infrastructure until metrics justify it

If richer analysis adds latency, first measure the current server-side path before adding complexity.

Preferred escalation path:

1. Optimize parser/resource lookup and response shaping in the existing NestJS process
2. Add memoization/caching at the service layer only if repeated analysis reads are materially expensive
3. Use Node built-ins like `worker_threads` only if CPU-bound processing becomes a demonstrated bottleneck

No new queue, Redis layer, or microservice is warranted for v3.1 as currently defined.

## Integration Points With Current Stack

### Client

- `client/src/pages/JobDetailPage.tsx`
  - likely becomes the main route owner for the unified analysis experience
- `client/src/pages/ParseJDPage.tsx`
  - should become a thin redirect/alias or be removed after migration
- `client/src/features/jobs/components/JobAnalysisView.tsx`
  - should become the base reusable analysis surface, expanded rather than duplicated
- `client/src/features/jobs/jobsApi.ts`
  - should remain the canonical client contract and data-fetching entry point for analysis
- `client/src/services/parser.ts`
  - should be retired or reduced to compatibility glue during migration
- `client/src/hooks/useJDParser.ts`
  - should not remain a long-term parallel fetching path

### Server

- `server/src/jobs/jobs.service.ts`
  - remains the orchestration point for job-specific analysis reads
- `server/src/jobs/jobs.controller.ts`
  - `GET /jobs/:id/analysis` should remain the primary endpoint
- `server/src/parser/parser.service.ts`
  - remains the analysis engine where scoring and suggestion improvements land
- `server/src/parser/nlp-resources.ts`
  - remains the right place for curated synonyms, phrase handling, and implied-skill resources
- `server/src/parser/types.ts`
  - should either become the canonical contract source or be replaced by shared schema exports

### Data / Persistence

No database technology change is needed.

Keep:

- PostgreSQL
- Prisma

Only add schema changes if the milestone explicitly requires persisted analysis metadata such as:

- cached analysis snapshots
- analysis versioning
- user dismissal/acceptance state for recommendations

Those are product requirements, not baseline stack requirements.

## Recommended Libraries

### Explicit guidance

- `react-router-dom`: keep, use route convergence rather than adding navigation tooling
- `@reduxjs/toolkit` RTK Query: keep, use as the single client fetch/cache path for analysis
- `@mui/material`: keep, expand existing analysis components instead of adding a second UI kit
- `wink-nlp` and `wink-eng-lite-web-model`: keep, these are already sufficient for deterministic phrase/token improvements in v3.1
- `zod` and `nestjs-zod`: keep, increase usage for shared analysis contract safety if needed

### Explicit no-new-library guidance

- No new client state library
- No new data fetching library
- No new NLP library for the base milestone
- No charting library addition unless a requirement explicitly introduces time-series or multi-dimensional analysis visualization
- No background-job or queue library for baseline v3.1 delivery

## What Not To Add And Why

### 1. Do not add another client data/state layer

Do not add:

- Zustand
- Redux slices for server data already handled by RTK Query
- TanStack Query usage for analysis in parallel with RTK Query

Why:

- The app already uses RTK Query for jobs analysis
- adding a second server-state pattern will increase drift during convergence
- the milestone’s problem is duplicated flows, not missing state tooling

### 2. Do not add another NLP package

Do not add:

- `natural`
- `compromise`
- external embeddings/vector libraries

Why:

- `wink-nlp` is already installed and aligned with the current explainable analysis direction
- a second NLP stack would split tokenization, normalization, and scoring behavior
- v3.1 needs reliability and explainability more than broader algorithm variety

### 3. Do not add LLM or external AI APIs for the core milestone

Do not add:

- OpenAI/Anthropic analysis calls
- hosted parsing APIs
- vector search services

Why:

- existing shipped value is deterministic and explainable analysis
- external AI introduces cost, latency, prompt/version drift, and weaker testability
- milestone scope is convergence plus targeted upgrade, not a trust-model rewrite

### 4. Do not add a queue or microservice prematurely

Do not add:

- BullMQ
- Redis as required infrastructure
- a dedicated parser microservice

Why:

- there is no evidence in current milestone context that analysis throughput requires it
- operational complexity would exceed v3.1 needs
- the simpler NestJS in-process path is easier to test and reason about

### 5. Do not introduce a second analysis contract format

Do not keep expanding both:

- legacy parser response fields for `JDParser`
- enriched analysis fields for `JobAnalysisView`

Why:

- this is the exact drift the milestone is supposed to eliminate
- compatibility mapping should be temporary and explicitly deprecated

## Practical Milestone Guidance

For downstream requirements and roadmap creation, treat the stack decision as:

1. **Converge first**
   - one route experience
   - one API path
   - one contract
   - one analysis component system

2. **Upgrade second**
   - improve scoring and recommendation ranking inside the existing parser service
   - expand explanation UX using the current MUI component stack
   - add schema discipline using existing `zod`

3. **Only then consider new infrastructure**
   - only if measured performance, maintainability, or product scope proves the current stack is insufficient

## Bottom Line

Milestone v3.1 does **not** need a major stack expansion. It needs an **approach correction**:

- converge on the existing jobs analysis pipeline
- remove the legacy parser UI/service split
- strengthen shared contracts with tooling already installed
- keep analysis deterministic and server-driven
- avoid new libraries unless a later v3.1 requirement exposes a concrete gap
