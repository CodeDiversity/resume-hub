# Phase 48: Match Intelligence v2.0 - Context

**Gathered:** 2026-03-05
**Status:** Ready for planning

<domain>
## Phase Boundary

Upgrade the existing job-match analysis so it handles stronger synonym recognition, meaningful multi-word phrase matching, implied skill recommendations, and a clearer explanation of why the resume matched or missed the job description. This phase improves matching precision and transparency within the existing analysis workflow; it does not add unrelated new capabilities.

</domain>

<decisions>
## Implementation Decisions

### Match reasoning and explanation
- Keep the existing high-level gauge and summary, but add a dedicated breakdown section below it for deeper reasoning.
- Show item-level reasoning inline rather than hiding it entirely in hover-only interactions.
- Separate direct missing terms, phrase gaps, and implied-skill recommendations so users can tell apart hard evidence from inferred guidance.
- Expose a visible explanation of why the score landed where it did, but stop short of a raw debug-style dump of exact internals.

### Synonym and phrase matching behavior
- Synonym handling should use moderate expansion, broader than strict alias-only matching but still constrained enough to stay believable.
- Phrase matching should focus on recognized role phrases, tool phrases, and common technical concepts rather than any repeated multi-word span.
- Full phrase matches should count more strongly than partial overlaps.
- Partial phrase overlap should be shown as weaker evidence, not treated as a full match and not discarded as if nothing matched.
- Exact matches should receive full score credit; synonym-expanded or phrase-expanded matches should receive slightly discounted credit.

### Implied skill recommendations
- Implied-skill inference should use moderate breadth, allowing reasonable related-skill recommendations without becoming speculative.
- Implied skills must appear in a separate recommendation group rather than being mixed into direct missing gaps.
- Each implied skill should explain the relationship that caused the inference, for example showing which JD term implied the recommendation.
- Implied skills are advisory only and must not directly increase the numeric match score.

### Claude's Discretion
- Exact copy, layout density, and visual treatment inside the breakdown section.
- The precise thresholds or heuristics used to separate strong phrase matches from partial evidence.
- The exact rule set or data source used to support moderate synonym and implied-skill expansion, as long as it remains explainable.

</decisions>

<specifics>
## Specific Ideas

- Trust matters more than maximum recall. Expanded matching should feel credible to the user.
- Explanations should clarify the score without turning the UI into a developer debugging panel.
- Inferred skills should be visibly distinct from direct JD evidence.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `server/src/parser/parser.service.ts`: Current taxonomy-driven keyword extraction, weighted scoring, summary generation, and suggestion generation all live here.
- `server/src/parser/types.ts`: Existing analysis contracts already model matched keywords, missing keywords, provenance, and suggestions.
- `server/src/parser/data/taxonomy.json`: Current canonical keyword and alias dataset; likely base input for stronger synonym handling.
- `client/src/features/jobs/components/JobAnalysisView.tsx`: Existing analysis page already renders the gauge, summary, comparison view, and actionable suggestions.
- `client/src/features/jobs/components/MatchComparison.tsx`: Existing matched vs missing presentation can be extended or complemented by the new breakdown experience.
- `client/src/features/jobs/jobsApi.ts`: Existing client-side analysis types and API query surface for `/jobs/:id/analysis`.

### Established Patterns
- Matching logic is deterministic and taxonomy-based, not LLM-driven.
- Prior phases already normalized aliases through canonical IDs; Phase 48 should extend that foundation rather than replace it.
- The client uses MUI cards, chips, paper sections, and RTK Query-backed server analysis views.
- Provenance and suggestion concepts already exist, so transparency improvements should build on those structures instead of inventing a parallel model.

### Integration Points
- `ParserService.analyzeJobDescription` is the primary backend integration point for expanded scoring and richer explanation payloads.
- `JobsService` and `GET /jobs/:id/analysis` are the delivery path for richer analysis data to the frontend.
- `JobAnalysisView` is the natural location for the new dedicated breakdown section.
- `MatchComparison` or sibling components will need to distinguish direct gaps, phrase gaps, and inferred recommendations in the UI.

</code_context>

<deferred>
## Deferred Ideas

None - discussion stayed within phase scope.

</deferred>

---

*Phase: 48-match-intelligence-v2-0*
*Context gathered: 2026-03-05*
