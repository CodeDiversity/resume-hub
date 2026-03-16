# Phase 86: Resume Header Data Foundation - Context

**Gathered:** 2026-03-14
**Status:** Ready for planning

<domain>
## Phase Boundary

Add a resume-owned contact header contract and persistence foundation so each resume can store its own rendered header values. This phase defines the saved fields, seeding behavior, and validation/normalization rules that later phases will use in builder editing and rendering. Internal resume name and target job remain organizer metadata and must not appear as rendered header content.

</domain>

<decisions>
## Implementation Decisions

### Starting values and ownership
- Existing resumes receive a one-time snapshot of the user's current profile contact data when the new header contract is introduced.
- New resumes also start from a one-time copy of current profile contact data at resume creation.
- After snapshotting, resume-owned header data stays frozen; later profile edits do not auto-sync into existing resumes.
- If the profile snapshot is missing a field, the resume stores that field as blank rather than borrowing internal resume metadata.

### Saved header contract
- The rendered name comes from a dedicated resume display-name field, seeded once from profile but independently editable from both profile full name and internal resume name.
- Professional title is a separate optional resume-owned header field and does not track the internal target job.
- Location is stored as one flexible display-ready line rather than separate city/state fields.
- v3.11 stores only the scoped first-class header fields: display name, optional professional title, email, phone, LinkedIn, website, and location.
- Extra/custom links remain out of scope for this phase and should not be added as spare slots or generic arrays.

### Validation and normalization
- Invalid header contact values block save with clear field-level errors.
- Email should be validated but otherwise preserved as typed rather than normalized.
- Phone numbers can accept common input formats but should be normalized into a clean standard display value before rendering.
- LinkedIn should accept either a handle or URL and normalize to a canonical LinkedIn profile URL.
- Website should accept friendly input, auto-add `https://` when needed, and normalize to a canonical URL.

### Claude's Discretion
- Exact field labels, helper copy, and validation error wording.
- Exact trigger point for the one-time snapshot, so long as behavior matches the locked snapshot-and-freeze model.
- Exact normalized phone display format, provided it stays consistent and human-readable.
- Internal schema shape and shared utility placement, provided the saved contract preserves the locked field set and behavior.

</decisions>

<specifics>
## Specific Ideas

- The new header should break live coupling to profile data without making existing resumes suddenly blank.
- Internal resume name and target-job metadata must not be reused as visible header stand-ins.
- The saved header contract should be render-ready across builder preview, PDF, and public/shared surfaces rather than requiring surface-specific interpretation.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `client/src/pages/ProfilePage.tsx`: already contains useful URL cleanup patterns for LinkedIn and website-style inputs, including protocol insertion and canonicalization.
- `client/src/features/resumes/utils/templateRegistry.ts`: already centralizes cross-surface resume rendering props and can be extended to carry the new resume-owned header fields.
- `client/src/features/resumes/components/resume-pdf/shared/PDFHeader.tsx`: already anticipates `website` and `linkedIn` props, which can help align PDF output once the contract exists.
- Existing profile DTO and profile tests provide a baseline for contact-field validation coverage.

### Established Patterns
- Resume-specific presentation data is stored on the `Resume` record, not as a global user preference.
- Current active resume renderers still derive visible header content from profile data plus internal resume/job metadata, which this phase needs to replace.
- Public sharing is privacy-aware by product direction, so later rendering phases should treat public contact exposure intentionally rather than as automatic profile inheritance.
- The builder already separates internal organizer metadata (`Resume Name`, `Target Job`) from rendered content concerns, and this phase should preserve that split.

### Integration Points
- Shared schema, server DTOs, Prisma `Resume` model, and resume create/update/read flows all need to carry the new resume-owned header contract.
- Builder draft initialization and save paths will need the header fields available for later editing phases even though this phase does not yet add the UI.
- `ResumePDF`, HTML templates, and public resume payloads are the downstream render surfaces that will eventually consume this contract in Phases 87-89.

</code_context>

<deferred>
## Deferred Ideas

- Extra/custom header links such as GitHub or Behance.
- Per-field public visibility controls for shared resumes.
- Any generic contact-items array or extensibility layer beyond the fixed v3.11 field set.

</deferred>

---

*Phase: 86-resume-header-data-foundation*
*Context gathered: 2026-03-14*
