# Phase 87: Builder Contact Editing and Preview - Context

**Gathered:** 2026-03-15
**Status:** Ready for planning

<domain>
## Phase Boundary

Enable users to edit the new resume-owned contact header fields directly in the resume builder. This phase adds the UI for editing display name, professional title, email, phone, LinkedIn, website, and location, ensuring they are saved and persisted for that specific resume. It also updates the builder preview (HTML and PDF) to render these saved values instead of falling back to global profile data or internal metadata.

</domain>

<decisions>
## Implementation Decisions

### Step structure and placement
- Add a new dedicated builder step: **"Contact Header"**.
- This step will be the second step in the workflow, appearing after "Personal Info" and before "Experience".
- The "Personal Info" step remains focused on internal metadata (Resume Name, Target Job).
- The "Contact Header" step focuses entirely on rendered content (Full Name, Professional Title, Email, Phone, LinkedIn, Website, Location).

### Field Labels and UX
- **Display Name**: Label as "Full Name" (this is the name that appears at the top of the resume).
- **Professional Title**: Label as "Professional Title" (this appears beneath the name).
- **Optional fields**: Clearly mark "Professional Title," "Phone," "LinkedIn," "Website," and "Location" as optional if they are blank in the saved contract.

### Validation and Normalization
- **Normalization on Blur**: Apply phone number formatting, LinkedIn URL normalization, and website protocol (`https://`) insertion immediately when the user leaves the input field.
- **Immediate Feedback**: Show validation errors (e.g., invalid email format) as soon as the field loses focus.
- **Save Trigger**: Persist the header fields to the backend when the user clicks "Next" or manually triggers a save in the builder.

### Preview Behavior
- **Hide if Blank**: If a contact field (email, phone, etc.) is left blank by the user, it must be completely hidden from both the builder preview and the final rendered outputs (no empty labels or icons).
- **No Metadata Fallback**: The rendered header must NEVER use the internal "Resume Name" or "Target Job" as a fallback for missing display name or professional title.
- **No Profile Fallback**: Once a resume is created (and snapshotted from profile), the builder preview only renders what is saved on the resume object, even if it is blank.

</decisions>

<specifics>
## Specific Ideas

- The "Contact Header" step should visually resemble the "Personal Info" step in terms of density and layout, but with more fields.
- Update `ResumePDF` and HTML templates (Classic, Modern, Minimal) to accept and prioritize the new `header*` fields.
- Ensure the `ResumeBuilderDraft` and `resumesApi` carry the new fields through the save/load cycle.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `client/src/features/resumes/components/build-resume/steps/PersonalInfoStep.tsx`: Baseline for creating the new "Contact Header" step.
- `shared/src/resumes.schema.ts`: Defines the `header*` field names and validation rules (already exists from Phase 86).
- `client/src/features/resumes/components/templates/*.tsx`: HTML templates that need to be updated to render the new header fields.
- `client/src/features/resumes/components/resume-pdf/templates/*.tsx`: PDF templates that need to be updated to render the new header fields.

### Integration Points
- `client/src/features/resumes/components/build-resume/types.ts`: Update `ResumeBuilderMetadata` and `ResumeBuilderDraft` to include the header fields.
- `client/src/features/resumes/hooks/useResumeBuilderDraft.ts`: Update the draft management and actions.
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`: Add the new step to `STAGES` and update the stage rendering logic.
- `client/src/features/resumes/components/ResumePDF.tsx`: Update to pass the new header fields to the underlying templates.

</code_context>

<deferred>
## Deferred Ideas

- Drag-and-drop reordering of contact links.
- Social media icons beyond LinkedIn/Website.
- Per-field public visibility toggles (handled in Phase 88/Future).

</deferred>

---

*Phase: 87-builder-contact-editing-and-preview*
*Context gathered: 2026-03-15*
