# Roadmap: Resume Hub

## Milestones

- ✅ **v3.0 Sharing, Intelligence & Technical Excellence** — Phases 46-50 shipped 2026-03-06 and archived with accepted gaps. See [.planning/milestones/v3.0-ROADMAP.md](/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/milestones/v3.0-ROADMAP.md).
- **v3.1 Analysis Convergence & Upgrade** — Phases 53-57 planned.

## Current Status

Active milestone: **v3.1 Analysis Convergence & Upgrade**

## Phases

- [x] **Phase 53: Canonical Analysis Contract & Orchestration** - Converge server-side analysis generation onto one canonical job analysis path and one stable saved-job result. (completed 2026-03-06)
- [x] **Phase 54: Shared Client Analysis Entry Path** - Route every supported entry point through one client analysis hook and one resilient state model. (3/3 plans complete: 54-01, 54-02, 54-03) (completed 2026-03-07)
- [x] **Phase 55: Unified Explainability Experience** - Present one shared analysis screen with aligned terminology, evidence, and in-context actions. (3/3 plans: 55-00, 55-01, 55-02 complete) (completed 2026-03-07)
- [x] **Phase 56: Recommendation Quality & Score Rationale** - Improve recommendation prioritization, recoverable-gap handling, and explanation of score drivers. (completed 2026-03-08)
- [x] **Phase 57: Legacy Path Removal & Parity Hardening** - Remove migration seams and lock in end-to-end continuity for analysis-to-tailoring flows. (2/2 plans complete) (completed 2026-03-07)

## Phase Details

### Phase 53: Canonical Analysis Contract & Orchestration
**Goal**: Every saved job analysis is produced by one canonical server-backed contract and orchestration path.
**Depends on**: Nothing (start of milestone)
**Requirements**: ANLY-02, RELY-02
**Plan Progress**: 3/3 complete (`53-01`, `53-02`, `53-03` complete)
**Success Criteria** (what must be TRUE):
1. `GET /jobs/:id/analysis` is the canonical source for saved-job analysis payloads and orchestration.
2. The same saved job returns the same analysis structure and score semantics regardless of which supported route initiated analysis.
3. Contract-level tests or fixtures verify parity for repeated fetches, refreshes, and route-origin transitions on the same job.
4. Compatibility seams remain migration-only and no longer define separate saved-job analysis behavior.

### Phase 54: Shared Client Analysis Entry Path
**Goal**: Every supported analysis entry point resolves through one client data path with reliable state handling.
**Depends on**: Phase 53
**Requirements**: ANLY-01, RELY-01
**Plan Progress**: 3/3 complete (`54-01`, `54-02`, `54-03` complete)
**Success Criteria** (what must be TRUE):
1. Users can reach the same analysis screen from each supported job-analysis entry point.
2. All supported entry points use one shared client hook or query path backed by the canonical server contract.
3. Loading, empty, error, and retry states behave consistently no matter where analysis is opened from.
4. Client cache and route wiring do not create duplicate analysis state models for the same job.

### Phase 55: Unified Explainability Experience
**Goal**: Users inspect one coherent analysis surface with aligned language, layered evidence, and direct next actions.
**Depends on**: Phase 54
**Requirements**: ANLY-03, EVID-01, EVID-02, ACTN-01
**Plan Progress**: 3/3 complete (`55-00`, `55-01`, `55-02` complete)
**Plans**:
- [x] 55-00-PLAN.md — Create test scaffold files for MatchGauge and MatchComparison
- [x] 55-01-PLAN.md — Add score labels to MatchGauge and restructure MatchComparison to stacked sections
- [x] 55-02-PLAN.md — Add tooltips to missing keywords, "Tailor Resume" CTA, and sort suggestions by impact
**Success Criteria** (what must be TRUE):
1. Analysis terminology, score labels, and recommendation language are consistent across the unified experience.
2. Users can review matched, missing, partial, and advisory findings in a layered explanation model.
3. Highlighted job-description evidence aligns with the score breakdown and visible finding categories.
4. Users can act on important gaps directly from the analysis screen via existing suggestion or creation flows.

### Phase 56: Recommendation Quality & Score Rationale
**Goal**: The unified analysis experience becomes materially more useful through better prioritization and clearer reasoning.
**Depends on**: Phase 55
**Requirements**: EVID-03, QUAL-01, QUAL-02
**Plan Progress**: 3/4 plans (56-00 complete, 56-01 complete, 56-02 complete, 56-03 pending)
**Plans**:
- [x] 56-00-PLAN.md — Create test scaffold files for priority scoring and UI components
- [x] 56-01-PLAN.md — Implement server-side priority scoring and rationale generation
- [x] 56-02-PLAN.md — Build score explainability: ScoreFactorBreakdown component and MatchGauge tooltip (human verified)
- [ ] 56-03-PLAN.md — Build gap visuals and priority display: MatchComparison enhancement, EnhancedSuggestionItem, JobAnalysisView wiring
**Success Criteria** (what must be TRUE):
1. Recommendations are prioritized by actionability instead of appearing as an undifferentiated missing-keyword list.
2. Phrase partials and other recoverable gaps are surfaced distinctly from exact matches and advisory-only suggestions.
3. Users can see which factors most affected the score and why individual recommendations were generated.
4. Engine or contract tests verify the upgraded prioritization and rationale behavior for representative analysis fixtures.

### Phase 57: Legacy Path Removal & Parity Hardening
**Goal**: Remove legacy analysis drift and preserve seamless movement from analysis into tailoring.
**Depends on**: Phase 56
**Requirements**: ACTN-02
**Plan Progress**: 2/2 complete (`57-01` complete, `57-02` complete)
**Plans**:
- [x] 57-01-PLAN.md — Harden analysis-to-builder navigation with URL handoff contract and job context restoration
- [x] 57-02-PLAN.md — Legacy path removal and parity hardening (4/4 tasks complete, human verified)
**Success Criteria** (what must be TRUE):
1. Users can move from the unified analysis experience into resume tailoring without losing job context or suggested next actions.
2. Legacy parse-route UI behavior that would create a second long-term analysis experience is removed or reduced to a non-user-facing compatibility seam.
3. End-to-end verification covers unified analysis entry, recommendation review, and tailoring handoff continuity.
