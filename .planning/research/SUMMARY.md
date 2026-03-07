# Research Summary: Milestone v3.1 Analysis Convergence & Upgrade

**Project:** Resume Hub  
**Summarized:** 2026-03-06  
**Milestone Focus:** Unify analysis entry points and improve the explainable analysis experience without destabilizing the existing product.

## Key Findings

### Stack Direction

- Use the existing stack rather than expanding it.
- Keep React Router, RTK Query, MUI, NestJS, Prisma, PostgreSQL, `wink-nlp`, and `zod`.
- Avoid adding a second client state layer, a second NLP library, external AI APIs, or queue/microservice infrastructure.
- Treat stronger shared contracts as a usage increase of the current `zod` tooling, not a new-stack decision.

### Product Direction

The milestone should produce **one explainable analysis system**, not two partially overlapping tools.

Table stakes:
- one shared analysis experience across entry points
- one analysis contract
- layered explainability
- action-oriented recommendations
- consistent terminology
- preserved highlighting and evidence visibility
- strong empty/loading/error states

Differentiators:
- one explanation model across score, breakdown, highlighting, and suggestions
- better prioritization of gaps by actionability
- stronger separation between direct evidence and inferred advice
- smoother handoff from analysis into tailoring
- richer score rationale and better partial-match handling

Anti-features:
- keeping both legacy and unified analysis UIs long-term
- opaque scoring upgrades
- AI-written resume content as part of this milestone
- separate client-side scoring behavior
- cosmetic route convergence without contract convergence

### Architecture Direction

- Make `GET /jobs/:id/analysis` the canonical analysis entry point.
- Keep `ParserService` as the analysis engine, but move orchestration around job/profile/library loading into one canonical path.
- Treat `POST /parser/analyze` and the current `ParseJDPage` flow as migration-only compatibility seams.
- Build around a shared analysis screen and a single client hook backed by `jobsApi`.
- Upgrade engine behavior only after route/contract convergence is in place.

### Pitfall Guardrails

The roadmap should prevent these failure modes:
- converging UI before defining the canonical contract
- mixing UX and engine changes without a baseline
- preserving legacy seams under a “unified” shell
- weakening explainability while simplifying layout
- breaking analysis-to-tailoring handoff
- letting score semantics drift
- shipping without parity instrumentation or fixture comparison
- handling state/cache differently across entry points
- structuring phases by page instead of dependency order
- declaring success based on visual parity instead of end-to-end parity

## Recommended Milestone Shape

The safest milestone shape is:

1. **Contract and orchestration convergence first**
2. **Shared client analysis path second**
3. **Unified analysis UX third**
4. **Engine and recommendation improvements fourth**
5. **Legacy-path cleanup last**

## Requirement-Scoping Guidance

Must-have scope for v3.1:
- one analysis surface for jobs with descriptions
- one canonical server-backed analysis contract
- one terminology system and shared explanation model
- preserved highlighting, score, breakdown, and recommendation behavior
- reliable action handoff into resume tailoring
- regression coverage for route parity, output parity, and handoff continuity

High-value optional scope if capacity allows:
- better prioritization of recommendations
- richer score rationale
- stronger treatment of phrase partials and recoverable gaps

## Recommended Milestone Framing

**Any user analyzing a job should encounter one coherent, explainable, action-oriented system, and that system should be visibly better than the v3.0 experience in both clarity and recommendation quality.**
