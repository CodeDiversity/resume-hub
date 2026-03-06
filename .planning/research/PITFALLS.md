# v3.1 Analysis Convergence & Upgrade Pitfalls

## Purpose

Milestone v3.1 combines two risky changes in one stream of work:

1. Converging multiple user entry points into one analysis experience
2. Upgrading the underlying analysis behavior at the same time

That combination is valuable, but it creates a consistent failure pattern: teams lose the ability to tell whether a regression came from the UX merge, the engine change, or an incomplete migration seam. The roadmap should be built to separate those risks even if the milestone goal stays unified.

## Recommended Phase Types

The roadmap should explicitly include these phase types instead of treating v3.1 as one broad "analysis rewrite":

- `Discovery/Baseline`: inventory current entry points, contracts, user flows, and score/output differences
- `Contract/Domain Convergence`: define one canonical analysis payload, state model, and behavior contract
- `Engine Upgrade`: improve scoring/recommendation logic behind stable contracts
- `UX Convergence`: unify screens, navigation, actions, and explanation patterns on top of the canonical contract
- `Migration/Compatibility`: bridge legacy paths, adapters, redirects, and deprecation steps
- `Instrumentation/Validation`: shadow comparisons, metrics, QA scenarios, and rollout checks
- `Cleanup/Removal`: delete legacy code only after parity and rollout criteria are met

## Pitfalls

### 1. Converging surfaces before defining the canonical analysis contract

**What goes wrong**
Different entry points keep slightly different payloads, loading states, score semantics, or action models. The UI looks unified, but the behavior is still bifurcated underneath.

**Warning signs**
- The roadmap talks about "reusing the best parts" of each page without naming the final source of truth
- Client types and server types are updated in parallel but not from one shared contract
- One page still needs special-case mapping logic after the "unified" component lands
- Score, suggestions, or evidence groups render differently depending on where analysis started

**Prevention**
- Add an early contract phase that defines one canonical analysis response and one canonical frontend view model
- Require a migration matrix that lists every analysis entry point, current backend path, current UI shell, and target path
- Keep any adapter layer temporary and named as migration-only code
- Set parity criteria before UI convergence starts: same score meaning, same evidence buckets, same suggestion actions

**Phase types that should address it**
- `Discovery/Baseline`
- `Contract/Domain Convergence`
- `Migration/Compatibility`

### 2. Changing UX and engine behavior at the same time without a baseline

**What goes wrong**
The team cannot tell whether user dissatisfaction comes from worse scoring, different wording, missing actions, or a new layout. Debugging becomes opinion-driven because there is no before/after baseline.

**Warning signs**
- No artifact compares old vs new analysis outputs on a fixed corpus of jobs/resumes
- Acceptance criteria say "better" or "clearer" without measurable examples
- QA only validates the new flow, not result parity or intentional deltas
- Stakeholder feedback quickly turns into "it feels off" with no diagnostic data

**Prevention**
- Create a golden dataset of representative jobs and resumes before implementation
- Record baseline outputs from both legacy and current enriched paths
- Separate roadmap checkpoints into:
  - parity-preserving convergence
  - intentional engine deltas with explicit rationale
- Require every engine change to document expected output shifts and non-goals

**Phase types that should address it**
- `Discovery/Baseline`
- `Engine Upgrade`
- `Instrumentation/Validation`

### 3. Treating the legacy path as a UI problem instead of a system migration

**What goes wrong**
The team swaps screens or routes but leaves old parsing services, old request flows, or old state assumptions alive. The app carries permanent dual-path behavior and future analysis changes keep splitting.

**Warning signs**
- Legacy endpoints or service methods remain "temporarily" in production with no removal criteria
- New components call old hooks or transforms because it is faster than finishing migration
- Route convergence happens before dependency convergence
- Deprecation is described as "later cleanup" rather than a gated roadmap outcome

**Prevention**
- Make migration its own phase type with explicit ownership
- Define removal gates for old routes, APIs, selectors, and components before building the new surface
- Track all compatibility shims in one checklist and require each to have an owner and exit condition
- Reserve a final cleanup/removal phase; do not rely on opportunistic cleanup

**Phase types that should address it**
- `Migration/Compatibility`
- `Cleanup/Removal`

### 4. Unifying the interface while weakening explainability and trust

**What goes wrong**
A cleaner UI collapses distinctions users rely on: direct evidence vs inferred advice, exact matches vs partials, or score vs recommendations. The analysis becomes visually simpler but less believable.

**Warning signs**
- Design proposals reduce evidence detail to save space
- Distinct buckets like direct gaps, phrase gaps, and implied skills are merged into one list
- Users can no longer see why a score changed or why a recommendation appeared
- A single summary card replaces evidence-level reasoning with generic prose

**Prevention**
- Preserve explicit evidence categories from the enriched engine as non-negotiable contract elements
- Define trust-critical UX invariants early:
  - score explanation remains visible
  - direct evidence and inferred advice stay visually separate
  - recommendation rationale is inspectable
- Run UX convergence reviews against trust criteria, not just layout consistency

**Phase types that should address it**
- `Contract/Domain Convergence`
- `UX Convergence`
- `Instrumentation/Validation`

### 5. Breaking action continuity between analysis and tailoring workflows

**What goes wrong**
The unified analysis page looks correct, but users lose the ability to act smoothly: add to resume, create missing content, resume a draft, or return to the builder with context intact.

**Warning signs**
- Roadmap items focus on analysis display but not downstream actions
- Existing builder integrations are treated as "out of scope"
- Redirects, resume selection, or draft hydration are left to implementation discretion
- New unified components do not preserve job-linked resume context

**Prevention**
- Treat analysis as a workflow surface, not a report page
- Include explicit end-to-end requirements for each action path:
  - start from parsed JD
  - start from saved job detail
  - add recommendation to an existing draft
  - create content from a detected gap
- Add flow-level validation for all entry-point-to-builder transitions

**Phase types that should address it**
- `UX Convergence`
- `Migration/Compatibility`
- `Instrumentation/Validation`

### 6. Letting score semantics drift during upgrade

**What goes wrong**
Scores appear comparable across experiences even though the meaning changed. Users interpret a lower or higher score as regression or improvement when the underlying model is different.

**Warning signs**
- The same gauge component is reused without clarifying score-version changes
- Engine changes alter weights, synonym breadth, or recommendation logic without a score policy
- Internal teams debate whether changed outputs are "bugs" or "expected"
- No versioning or release notes exist for meaningful scoring changes

**Prevention**
- Define score invariants before implementation:
  - what the score measures
  - what does and does not affect it
  - which evidence types are advisory only
- If semantics change materially, version the scoring policy internally and document expected differences
- Validate unchanged examples that should stay stable and changed examples that should shift intentionally

**Phase types that should address it**
- `Contract/Domain Convergence`
- `Engine Upgrade`
- `Instrumentation/Validation`

### 7. Shipping without shadow comparison or observability

**What goes wrong**
The team replaces production behavior without being able to compare old and new outputs, failure rates, latency, or user drop-off by entry point.

**Warning signs**
- No temporary dual-run or fixture comparison exists
- Metrics track page visits but not analysis completion, retry, or action follow-through
- Performance checks happen after UI merge instead of before rollout
- Bug reports rely on screenshots because structured analysis output is not logged or inspectable

**Prevention**
- Add shadow comparison tools or fixture-based diffing before rollout
- Instrument:
  - analysis requested
  - analysis succeeded/failed
  - time to result
  - recommendation acted on
  - handoff to resume builder
- Define rollout gates for correctness, latency, and action conversion

**Phase types that should address it**
- `Instrumentation/Validation`
- `Migration/Compatibility`

### 8. Underestimating state and caching complexity across entry points

**What goes wrong**
Different routes or components cache analysis differently, producing stale results, duplicate requests, or mismatched UI after navigation. The app appears flaky even when the engine is correct.

**Warning signs**
- Entry-point-specific loading and cache invalidation logic survives the convergence effort
- Users see different analysis after refresh vs in-app navigation
- Builder sidebar and standalone analysis page do not refresh from the same trigger rules
- Queries are keyed by route shape instead of domain identity

**Prevention**
- Define one analysis domain model and one cache identity strategy
- Normalize refresh and invalidation rules across standalone and embedded surfaces
- Add navigation and refresh test cases, not only isolated component tests
- Review route params, query params, and draft state assumptions before merging UI shells

**Phase types that should address it**
- `Contract/Domain Convergence`
- `UX Convergence`
- `Instrumentation/Validation`

### 9. Making the roadmap page-centric instead of dependency-centric

**What goes wrong**
Phases are organized by screens like `ParseJDPage` and `JobDetailPage`, so each phase cuts vertically through contract, engine, UI, and migration concerns. This hides shared dependencies and guarantees rework.

**Warning signs**
- Separate phases exist for each page instead of shared analysis layers
- The roadmap duplicates similar acceptance criteria per screen
- Later phases reopen earlier files to finish shared behavior that should have landed first
- Cleanup is impossible because each screen still owns part of the logic

**Prevention**
- Sequence phases by dependency order:
  - baseline and contract
  - engine
  - shared UI primitives
  - entry-point migration
  - cleanup
- Require each phase to produce artifacts reusable by all entry points
- Use one parity checklist across all entry points instead of page-local definitions of done

**Phase types that should address it**
- `Discovery/Baseline`
- `Contract/Domain Convergence`
- `Migration/Compatibility`
- `Cleanup/Removal`

### 10. Declaring success at visual convergence instead of end-to-end parity

**What goes wrong**
The milestone is considered complete once both entry points render the same analysis component, even if one still has different backend behavior, degraded actions, missing states, or unverified edge cases.

**Warning signs**
- Demo scripts emphasize screenshots instead of flows
- Verification focuses on component rendering rather than user outcomes
- Legacy code remains but is considered harmless because "users won’t hit it much"
- No final checklist proves the old path is unreachable or unnecessary

**Prevention**
- Define milestone success as end-to-end parity plus intentional improvements, not shared visuals
- Require verification artifacts for:
  - entry-point equivalence
  - engine output expectations
  - action continuity
  - deprecation completion
- Do not archive the milestone with known convergence debt unless it is explicitly split into a follow-up milestone

**Phase types that should address it**
- `Instrumentation/Validation`
- `Cleanup/Removal`

## Roadmap Guardrails

To prevent these mistakes, v3.1 should be planned with the following guardrails:

- Put `Discovery/Baseline` first and make it produce a full entry-point inventory plus a golden comparison dataset
- Do `Contract/Domain Convergence` before major UI work so all entry points target one analysis model
- Keep `Engine Upgrade` behind a stable contract and document intended output deltas
- Treat `Migration/Compatibility` as first-class work with explicit removal criteria for the legacy path
- Add an `Instrumentation/Validation` phase before broad rollout so parity, latency, and user action continuity are measurable
- End with `Cleanup/Removal`, not "cleanup if time permits"

## Suggested Definition-of-Done for v3.1

- All production analysis entry points use the same canonical backend contract
- Legacy analysis code paths have named removal commits or an explicit deferred follow-up milestone
- Shared UX preserves explainability distinctions and downstream tailoring actions
- Golden fixtures show either parity or intentional, documented engine deltas
- Validation proves route-to-route parity, builder handoff continuity, and acceptable performance
- Milestone verification explicitly checks convergence debt is closed rather than visually masked
