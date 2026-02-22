# Phase 0: Validation - Context

**Gathered:** 2026-02-22
**Status:** Ready for planning

<domain>
## Phase Boundary

Validate problem/solution with real users before building MVP. User sees landing page with clear value proposition, enters email, answers 3 questions (role seeking, volume of applications, current tool). System stores email with metadata for follow-up.

</domain>

<decisions>
## Implementation Decisions

### Landing page design
- Layout: Scroll to form — value proposition section first, then capture form below
- Headline: Outcome-focused — "Land more interviews with resumes that match the job"
- Visual style: Bold and distinctive (not generic/minimal)
- CTA: Solid button with clear hover state

### Form UX
- Structure: Two sections — email first, then 3 questions in a separate section
- Validation: Inline (real-time feedback as they type)
- Question inputs: Multiple choice for all 3 questions (role seeking, volume, current tool)
- Progress: Show progress indicator for the question section

### Data handling
- Storage: Database (PostgreSQL with Prisma - same stack as Phase 1)
- Email validation: Format check only (standard email regex)
- Metadata: Required fields only (email, role, volume, tool) — no extra tracking
- Duplicates: Block duplicates — show error if email already submitted

### Success state
- Presentation: On-page message (stay on same page, replace form with success)
- Content: With next steps — include what happens next / timeline
- Additional: Community link (opportunity to join community/mailing list)
- Visual: Replace form with success message

</decisions>

<specifics>
## Specific Ideas

- "Bold, distinctive - stand out from generic job tools"
- Value prop first, capture form below the fold
- Progress indicator for the question flow

</specifics>

<deferred>
## Deferred Ideas

None — all discussion stayed within Phase 0 scope (landing page + email capture for validation)

</deferred>

---

*Phase: 00-validation*
*Context gathered: 2026-02-22*
