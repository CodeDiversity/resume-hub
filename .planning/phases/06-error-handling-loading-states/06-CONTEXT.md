# Phase 6: Error Handling & Loading States - Context

**Gathered:** 2026-02-25
**Status:** Ready for planning

<domain>
## Phase Boundary

Implement error boundaries and skeleton loaders for graceful error recovery and smooth loading feedback. This phase covers:
- Error boundaries that catch component crashes and show UI (not white screen)
- Retry functionality for error recovery
- Skeleton loaders on 4 pages: Bullet Library, Jobs list, Applications, Resume Builder
- Console logging for debugging

</domain>

<decisions>
## Implementation Decisions

### Error Boundary UI
- Full-page overlay design (not inline)
- User-friendly error message only (no technical details shown to user)
- No visual icon/illustration - minimal text + retry button
- CTA button text: **Claude's discretion** ("Try Again" or "Reload Page")

### Skeleton Loader Design
- Animation style: **Shimmer** (gradient sweep left to right)
- Color: **Brand color**
- Layout matching: **Layout match** (rough shapes matching content structure)
- No "Loading..." text - just visual skeleton shapes

### Retry Behavior
- Retry action: **Claude's discretion** (remount component preferred for UX)
- Retry limit: **Claude's discretion** (3 attempts recommended)
- After max retries: **Claude's discretion** (suggest navigation or show support option)

### Error Logging
- Log format: **console.error** with timestamp
- Details logged: **Claude's discretion** (stack trace, component context, user journey)

### Claude's Discretion
- Error boundary CTA button text ("Try Again" vs "Reload Page")
- Retry mechanism (component remount vs page reload)
- Retry limit count
- What to do after max retries exhausted
- Exact error details to log (stack trace, component context, user journey)

</decisions>

<specifics>
## Specific Ideas

No specific references or examples provided - open to standard approaches.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 06-error-handling-loading-states*
*Context gathered: 2026-02-25*
