# Feature Scope: Milestone v3.1 Analysis Convergence & Upgrade

**Domain:** Resume Hub analysis experience  
**Researched:** 2026-03-06  
**Milestone Focus:** Unify analysis entry points and raise the quality of the explainable analysis workflow.

## Current Product Reality

Resume Hub already ships two different analysis experiences:

- `JobDetailPage` uses the modern flow: weighted match score, matched vs missing comparison, explainable breakdown, suggestions, highlighting, and tailoring entry points.
- `ParseJDPage` still uses the older parser flow: manual analyze button, coverage score, basic matched/missing chips, responsibilities, and bullet suggestions.

For v3.1, convergence should mean more than removing a route. The product should behave like there is one analysis system, one explanation model, and one set of next actions regardless of where the user starts.

## Recommended Product Behavior

A modern explainable analysis experience for this milestone should behave like this:

1. A user can enter analysis from any relevant job surface and land in the same analysis shell, not a legacy alternate page.
2. The first screen answers three questions immediately:
   - How strong is my current match?
   - What is helping or hurting that score?
   - What should I do next?
3. Explanation is layered:
   - Top layer: score and short summary.
   - Middle layer: matched, missing, partial, and advisory groups.
   - Deep layer: evidence and rationale for each item.
4. The experience stays action-oriented:
   - every important gap should either point to existing content, recommend creation, or explain why no safe suggestion exists.
5. Keyword highlighting and breakdowns should agree with each other so users do not see contradictory views of the same JD.
6. Route and component boundaries should be invisible to the user. A job with a description should always expose the same analysis capability and terminology.

## Table Stakes

These are the minimum features required for v3.1 to feel coherent and complete.

| Feature | Why It Is Table Stakes | Complexity | Depends On Existing Features |
|---------|-------------------------|------------|------------------------------|
| **Single analysis entry experience** | Users should not have to choose between a richer analysis page and a legacy parser page. | Medium | `JobDetailPage`, `ParseJDPage`, `JobAnalysisView`, route cleanup |
| **Shared analysis contract across entry points** | The same job should return the same score, buckets, and rationale everywhere. | Medium | Existing `/jobs/:id/analysis` payload, current breakdown contract |
| **Layered explainability** | Score-only UX is not enough; users must see matched, missing, and advisory evidence separately. | Low | Current match gauge, comparison view, `MatchBreakdown`, gap typing |
| **Clear next-step actions for important gaps** | Modern analysis must convert insight into resume work, not stop at diagnosis. | Low | Existing suggestions, tailoring workflow, build-resume deep links |
| **Consistent terminology and status messaging** | `coverage score`, `match score`, `keyword analysis`, and `match analysis` should not coexist as competing concepts. | Low | Current copy in parser components and jobs analysis UI |
| **No-regression keyword highlighting** | Users already expect the JD text to show what the system recognized. Unified analysis must preserve that evidence view. | Low | Existing extracted keywords/highlighting pipeline |
| **Graceful empty, loading, and incomplete-profile states** | Convergence fails if the unified surface only works for the happy path. | Low | Existing alert/loading behavior in both pages |

## Differentiators

These are the behaviors that would make v3.1 meaningfully better, not just merged.

| Feature | Why It Differentiates | Complexity | Depends On Existing Features |
|---------|------------------------|------------|------------------------------|
| **One explanation model across score, breakdown, highlighting, and suggestions** | Users trust the system more when every view tells the same story and each action can be traced back to evidence. | Medium | Existing breakdown groups, highlighting, suggestions, phrase/implied typing |
| **Gap prioritization by actionability, not just absence** | A modern experience should tell users which missing items are easiest or highest-value to fix first. | Medium | Existing suggestion categories, weighted scoring, tailoring workflow |
| **Visible separation of hard evidence vs inferred advice** | Distinguishing direct missing terms from phrase gaps and implied recommendations is a trust feature. | Low | Current `gapType` support and advisory breakdown sections |
| **Inline path from analysis to tailoring with preserved context** | Users should move from diagnosis to editing without re-deciding what to fix. | Medium | Existing resume-builder query params, auto-add/auto-create flows |
| **Upgraded summary and scoring rationale** | If the engine improves, the explanation should surface why the score changed, not just output a new number. | Medium | Existing score generation, breakdown rationale, summary templating |
| **Prioritized partial-match treatment** | Showing phrase partials or weak evidence as recoverable opportunities is more useful than binary matched/missing lists. | Medium | Match intelligence v3.0 breakdown/evidence model |

## Anti-Features

These would add cost, confusion, or trust damage and should be explicitly excluded from v3.1.

| Anti-Feature | Why To Avoid It | Better Direction |
|--------------|-----------------|------------------|
| **Maintaining both legacy and unified analysis UIs long-term** | It preserves product ambiguity and doubles testing/copy burden. | Converge on one analysis shell and retire the legacy parser presentation. |
| **Opaque scoring upgrades** | Better numbers without better rationale will feel arbitrary and can reduce trust. | Any engine change must map to visible explanation output. |
| **LLM-written resume content as the default gap fix** | It changes the milestone from explainable analysis into automated authorship and raises truthfulness risk. | Keep suggestions action-oriented and user-controlled. |
| **Overloaded dashboards with every metric exposed at once** | More panels do not equal more clarity; they make convergence feel heavier instead of simpler. | Keep the hierarchy: score, explanation, actions, then details. |
| **Mixing inferred recommendations into direct missing lists** | It blurs evidence quality and weakens explainability. | Keep advisory items visibly separate. |
| **Independent client-side scoring paths** | Multiple scoring implementations will drift and break trust. | Keep one server-backed analysis source of truth. |
| **Route-level convergence without contract convergence** | Reusing one page while leaving old/new payload semantics intact would be cosmetic only. | Align data model, copy, and action model together. |

## Complexity and Dependency Notes

### Low Complexity

- Copy and terminology unification
- Empty/error/loading state standardization
- Preserving and repositioning existing highlight and breakdown sections
- Retiring or redirecting the legacy parser entry once the unified surface exists

### Medium Complexity

- Merging `ParseJDPage` behavior into the modern analysis path without losing any currently exposed value
- Aligning all actions, summaries, and evidence buckets under one contract
- Tightening prioritization logic so suggestions feel ordered and useful
- Upgrading score rationale while preserving existing explainability guarantees

### Higher-Risk Areas Inside This Milestone

- Any analysis-engine changes that alter score behavior will require careful UI explanation updates and test refreshes
- Any attempt to preserve both old and new analysis result shapes will create migration drag
- Builder handoff must preserve context cleanly or the unified analysis surface will still feel disconnected from tailoring

## Requirement Scoping Guidance

If v3.1 needs a tight scope, treat these as required:

- one analysis surface for jobs with descriptions
- one server-backed analysis contract
- one terminology set
- preserved highlighting, score, breakdown, and suggestions
- clear action handoff into tailoring

Treat these as high-value but optional within the milestone if capacity is tight:

- improved prioritization of suggestions
- richer score factor explanation
- stronger handling of partial phrase evidence

Do not let the milestone expand into:

- AI resume writing
- broad semantic/black-box matching
- new standalone parser workflows
- analytics-heavy dashboards unrelated to user action

## Recommended Milestone Framing

The right v3.1 bar is:

**"Any user analyzing a job should encounter one coherent, explainable, action-oriented system, and that system should be visibly better than the v3.0 experience in both clarity and recommendation quality."**

That framing keeps the milestone centered on convergence plus meaningful upgrade, rather than a visual merge or an engine-only rewrite.
