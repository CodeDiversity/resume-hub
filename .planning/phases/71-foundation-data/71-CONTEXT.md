# Phase 71: Foundation & Data - Context

**Gathered:** 2026-03-10
**Status:** Ready for planning

<domain>
## Phase Boundary

Update the resume data model and backend resume APIs so template configuration can be saved and retrieved per resume. This phase covers persistence and API contract only for `templateId`, `themeColor`, and `fontFamily`. Building the template registry, selection UI, live preview, PDF styling, and public-view styling stays in later phases.

</domain>

<decisions>
## Implementation Decisions

### Default styling baseline
- Every newly created resume should persist a full default styling package immediately rather than leaving styling unset.
- Resumes created before v3.6 should converge to the same default styling baseline so resume behavior stays consistent across old and new records.
- Each new resume should start from the system default every time rather than inheriting the user's most recently used styling from another resume.
- The existence of a system default is locked, but the exact visual direction of that default can be chosen during planning and implementation.

### Validation contract
- `templateId` should only accept known template IDs from the supported registry; unknown values should not be treated as valid saved choices.
- `fontFamily` should only accept values from a curated ATS-safe font list.
- `themeColor` should support any valid hex color rather than being limited to a fixed preset palette.
- If stored styling data is invalid on an existing resume, the experience should fall back to default styling and continue loading instead of failing hard.

### Reset behavior
- Later styling controls should include a reset action that restores template, color, and font together rather than resetting fields one by one.
- Reset should persist the baseline default values back onto the resume rather than clearing fields to null.
- The same reset behavior should be usable to normalize older resumes that contain stale or invalid styling data.
- Reset should be exposed as a visible secondary action when template controls arrive in later phases.

### Claude's Discretion
- Exact default `templateId`, default `themeColor`, and default `fontFamily` values.
- Exact copy for fallback and reset-related messaging.
- Whether legacy default normalization happens via migration, save path, or lazy backfill, so long as the product behavior above is preserved.

</decisions>

<specifics>
## Specific Ideas

- Styling should behave as part of a resume's saved identity, not as a temporary session preference.
- Defaults should provide a consistent baseline for every resume without carrying styling choices across unrelated resumes.
- Validation should be strict for template and font identity, but flexible for color choice.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `server/prisma/schema.prisma`: `Resume` already owns persisted resume-level state and is the correct place to add template configuration fields.
- `server/src/resumes/resumes.service.ts`: existing create/update/find flows already centralize resume persistence and return the resume payload with related job data.
- `server/src/resumes/resumes.controller.ts`: current authenticated REST surface is already `GET /resumes`, `GET /resumes/:id`, `POST /resumes`, and `PUT /resumes/:id`.
- `shared/src/resumes.schema.ts`: shared Zod schema defines the cross-client/server resume contract and will need to reflect the new styling fields.
- `server/src/resumes/resumes.dto.ts`: Nest DTO validation mirrors the shared contract and is the existing validation boundary for resume create/update.
- `client/src/features/resumes/resumesApi.ts` and `client/src/services/resumes.ts`: current client resume fetch/save calls already assume the shared resume contract and will automatically benefit from expanded response fields.

### Established Patterns
- Resume data is persisted per resume record, not as a user-level global preference.
- Resume reads and writes already go through a shared schema plus server DTO validation pairing.
- Public resume retrieval currently selects a curated subset of resume fields in `server/src/resumes/public-resumes.controller.ts`, which will matter in later phases when template styling reaches the public view.
- Current builder save flow in `client/src/features/resumes/hooks/useResumeBuilder.ts` persists through the existing create/update mutations rather than a separate styling endpoint.

### Integration Points
- Adding styling fields to the `Resume` Prisma model is the primary data-layer integration point for this phase.
- Shared schema and server DTO updates must stay aligned so the API contract for create/update/fetch remains consistent.
- Existing authenticated resume fetch/update endpoints are the intended place to save and retrieve template configuration.
- Later phases for PDF and public resume styling will depend on this phase exposing stable styling fields on resume reads.

</code_context>

<deferred>
## Deferred Ideas

- Template gallery and styling controls UI.
- Exact template registry contents and the three initial template implementations.
- PDF rendering and public resume rendering with selected styling.
- User-facing messaging and interaction design for reset/fallback flows.

</deferred>

---

*Phase: 71-foundation-data*
*Context gathered: 2026-03-10*
