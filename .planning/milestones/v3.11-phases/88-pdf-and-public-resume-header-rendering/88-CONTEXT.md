# Phase 88: PDF and Public Resume Header Rendering - Context

**Gathered:** 2026-03-15
**Status:** Ready for planning
**Source:** PM Assistant `/pm:phase-context`

<domain>
## Phase Boundary

Render the saved resume-owned contact header consistently in two output surfaces:
1. **Exported PDFs** — When a user downloads their resume as PDF (from either builder or public view)
2. **Public/Shared resumes** — When viewing a publicly shared resume via slug

This phase ensures both surfaces use the saved `headerDisplayName`, `headerTitle`, `headerEmail`, `headerPhone`, `headerLinkedIn`, `headerWebsite`, `headerLocation` from the resume record instead of falling back to live profile data.

</domain>

<decisions>
## Implementation Decisions

### Backend API Changes
- **Add header fields to public resume API**: Update `server/src/resumes/public-resumes.controller.ts` to select the new header fields (`headerDisplayName`, `headerTitle`, `headerEmail`, `headerPhone`, `headerLinkedIn`, `headerWebsite`, `headerLocation`) from the resume table and return them in the response.
- **Deprecate user profile fallback**: The public API should NOT return user profile contact data. The frontend should ONLY use the resume-owned header fields.

### Frontend Public View Changes
- **Update PublicResumeView to accept header**: Add `header?: ResumeBuilderHeader` to the `PublicResumeData` interface and populate it from the API response.
- **Pass header to ResumePDF**: When rendering the PDF download, pass the header prop so `resolveTemplateHeader` prioritizes saved header data.
- **Pass header to HTML templates**: Pass the header prop to `HtmlTemplate` so it uses the resolved header (via `resolveTemplateHeader`) instead of raw name/email/phone/address.

### Clickable Contact Links
- **Preserve clickable links**: Ensure the PDF templates render email as `mailto:` link, phone as `tel:` link, LinkedIn and website as clickable URLs.
- **Test link rendering**: Verify links work correctly in exported PDFs (PDF viewers handle these differently than browsers).

### Template Consistency
- **Same header across all surfaces**: The resolved header from `resolveTemplateHeader` must produce identical output in:
  - Builder preview (Phase 87 complete)
  - PDF export (this phase)
  - Public HTML view (this phase)

</decisions>

<canonical_refs>
## Canonical References

- **Template header resolution**: `client/src/features/resumes/utils/templateHeader.ts`
- **Resume builder header types**: `client/src/features/resumes/components/build-resume/types.ts` (ResumeBuilderHeader interface)
- **Public resume controller**: `server/src/resumes/public-resumes.controller.ts`
- **Public resume view**: `client/src/features/resumes/components/PublicResumeView.tsx`
- **PDF resume component**: `client/src/features/resumes/components/ResumePDF.tsx`
- **HTML template registry**: `client/src/features/resumes/utils/templateRegistry.ts`
- **Phase 87 context**: `.planning/phases/87-builder-contact-editing-and-preview/87-CONTEXT.md`
</canonical_refs>

<specifics>
## Specific Ideas

### Backend Changes
```typescript
// In public-resumes.controller.ts select:
{
  headerDisplayName: true,
  headerTitle: true,
  headerEmail: true,
  headerPhone: true,
  headerLinkedIn: true,
  headerWebsite: true,
  headerLocation: true,
}
```

### Frontend Interface Update
```typescript
interface PublicResumeData {
  // ... existing fields
  header?: {
    headerDisplayName?: string | null;
    headerTitle?: string | null;
    headerEmail?: string | null;
    headerPhone?: string | null;
    headerLinkedIn?: string | null;
    headerWebsite?: string | null;
    headerLocation?: string | null;
  };
}
```

### ResumePDF Usage
```typescript
<ResumePDF
  header={resume.header}  // NEW: pass saved header
  name={undefined}        // No longer needed if header provided
  email={undefined}
  // ... rest of props
/>
```

### HTML Template Usage
```typescript
<HtmlTemplate
  header={resume.header}  // NEW: pass saved header
  name={undefined}
  email={undefined}
  phone={undefined}
  address={undefined}
  // ... rest of props
/>
```

</specifics>

<deferred>
## Deferred Ideas

- **Per-field visibility toggles** — Allow users to hide specific fields in public view (future phase)
- **Drag-and-drop reordering** of contact links (from Phase 87)
- **Social media beyond LinkedIn** (from Phase 87)
- **ATS-specific template variants** — Different header layouts for ATS optimization

</deferred>

---
