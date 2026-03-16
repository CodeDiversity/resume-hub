<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **Add header fields to public resume API**: Update `server/src/resumes/public-resumes.controller.ts` to select the new header fields
- **Deprecate user profile fallback**: The public API should NOT return user profile contact data
- **Update PublicResumeView to accept header**: Add header prop to PublicResumeData interface
- **Pass header to ResumePDF**: When rendering the PDF download, pass the header prop
- **Pass header to HTML templates**: Pass the header prop to HtmlTemplate
- **Preserve clickable links**: Ensure PDF templates render email as mailto:, phone as tel:, LinkedIn and website as clickable URLs

### Claude's Discretion
- Specific implementation approach for passing header to components (the specific code patterns shown in context are recommendations, not requirements)

### Deferred Ideas (OUT OF SCOPE)
- Per-field visibility toggles
- Drag-and-drop reordering of contact links
- Social media beyond LinkedIn
- ATS-specific template variants

</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| FMT-02 | User sees clickable contact links for supported header fields in rendered resume outputs. | Templates already implement clickable links via resolveTemplateHeader (mailto, tel, URL) |
| REND-02 | User sees the same saved contact header in exported PDF resumes. | ResumePDF already accepts header prop and passes to templates |
| REND-03 | User sees the same saved contact header in public/shared resume views. | HTML templates already use resolveTemplateHeader with header prop |
| REND-04 | Public/shared resume views render resume-owned header data rather than live profile-derived contact data. | Requires backend API change + frontend to pass header instead of user.* fields |
</phase_requirements>

# Phase 88: PDF and Public Resume Header Rendering - Research

**Researched:** 2026-03-15
**Domain:** Resume PDF export and public resume view rendering
**Confidence:** HIGH

## Summary

Phase 88 requires updating two output surfaces to use resume-owned header data:
1. **Public resume API** - Add header fields to the response and remove user profile fallback
2. **Frontend rendering** - Pass header to ResumePDF and HTML templates

The good news: The template rendering pipeline already supports header-based rendering. The `resolveTemplateHeader` function in `client/src/features/resumes/utils/templateHeader.ts` already prioritizes `header` prop when provided. Both HTML and PDF templates already render clickable links (mailto:, tel:, URLs).

**Primary recommendation:** Update backend API to return header fields, then update `PublicResumeView.tsx` to pass the header to both `ResumePDF` and `HtmlTemplate` instead of individual name/email/phone/address props.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @react-pdf/renderer | Latest | PDF generation in React | Used throughout project for PDF exports |
| Prisma | Latest | Database ORM | Primary data access layer |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| resolveTemplateHeader | N/A (utility) | Resolves header from header prop or fallback props | Always - templates already use this |

### No New Dependencies Required
This phase does not require installing any new packages - all functionality already exists in the codebase.

## Architecture Patterns

### Data Flow: Backend to Template
```
Backend (public-resumes.controller.ts)
    ↓ (add header fields to select)
Frontend (PublicResumeView.tsx)
    ↓ (pass header prop)
ResumePDF / HtmlTemplate
    ↓ (use resolveTemplateHeader)
Template rendering with clickable links
```

### Backend API Pattern
**What:** Add header fields to Prisma select statement

**When to use:** When extending the public resume response

**Example:**
```typescript
// In public-resumes.controller.ts findFirst select:
select: {
  // ... existing fields
  headerDisplayName: true,
  headerTitle: true,
  headerEmail: true,
  headerPhone: true,
  headerLinkedIn: true,
  headerWebsite: true,
  headerLocation: true,
}
```

### Frontend Data Flow Pattern
**What:** Pass header object instead of individual fields

**When to use:** When updating PublicResumeView to use resume-owned header

**Example:**
```typescript
// Current (lines 162-175 in PublicResumeView.tsx):
<ResumePDF
  name={fullName}
  email={email}
  // ...
/>

// Updated:
<ResumePDF
  header={resume.header}  // NEW: pass saved header
  name={undefined}        // Not needed when header provided
  email={undefined}
/>
```

### Template Header Resolution Pattern
**What:** `resolveTemplateHeader` prioritizes header prop over individual fields

**When to use:** Always - templates should pass header to this function

**Source:** `client/src/features/resumes/utils/templateHeader.ts` lines 31-88
```typescript
const resolvedHeader = resolveTemplateHeader({
  name,
  email,
  phone,
  address,
  job,
  header,  // When provided, this takes priority
});
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Header resolution logic | Custom logic in each template | resolveTemplateHeader utility | Already handles fallback, clickable link generation, value cleaning |
| Clickable link generation | Manual href construction | TemplateHeaderContact from resolveTemplateHeader | Already creates mailto:, tel:, and URL links correctly |
| PDF links | Custom Link implementations | @react-pdf Link component | Already integrated in templates with proper src handling |

**Key insight:** The entire header rendering pipeline was designed to support the resume-owned header. Phase 87 completed the builder preview, Phase 88 completes the public/PDF surfaces.

## Common Pitfalls

### Pitfall 1: Forgetting to pass header to both PDF and HTML
**What goes wrong:** PDF shows correct header but HTML view still uses user profile data
**Why it happens:** Developers update one component but forget the other
**How to avoid:** Update both ResumePDF and HtmlTemplate props in same change
**Warning signs:** Tests pass for one surface but fail for other

### Pitfall 2: Backend select missing new fields
**What goes wrong:** API returns empty header, frontend falls back to user profile
**Why it happens:** Forgetting to add new fields to Prisma select statement
**How to avoid:** Add all 7 header fields to select: headerDisplayName, headerTitle, headerEmail, headerPhone, headerLinkedIn, headerWebsite, headerLocation
**Warning signs:** API response missing header fields in network tab

### Pitfall 3: Legacy fallback remains when it shouldn't
**What goes wrong:** User sees old profile data instead of saved resume header
**Why it happens:** Frontend passes both header and individual fields, resolveTemplateHeader uses header but caller doesn't verify
**How to avoid:** Pass `undefined` for name/email/phone/address when header is provided, or verify resolved header in tests
**Warning signs:** Public resume shows different data than builder preview

### Pitfall 4: PDF link rendering issues
**What goes wrong:** Clickable links don't work in some PDF viewers
**Why it happens:** PDF viewers handle links differently; some require specific URL formats
**How to avoid:** The existing implementation uses @react-pdf Link with src prop - this is the correct approach
**Warning signs:** Links work in browser preview but not in downloaded PDF

## Code Examples

### Backend: Adding header fields to public API
```typescript
// server/src/resumes/public-resumes.controller.ts
// Add to the select object (around line 12-36):
{
  id: true,
  name: true,
  // ... existing fields ...
  headerDisplayName: true,   // NEW
  headerTitle: true,        // NEW
  headerEmail: true,        // NEW
  headerPhone: true,        // NEW
  headerLinkedIn: true,     // NEW
  headerWebsite: true,     // NEW
  headerLocation: true,     // NEW
  user: {
    select: {
      // REMOVE fullName and email - not needed for public view
      // Keep nothing - public resumes use resume header, not profile
    },
  },
}
```

### Frontend: Updating PublicResumeData interface
```typescript
// client/src/features/resumes/components/PublicResumeView.tsx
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

### Frontend: Passing header to ResumePDF
```typescript
// client/src/features/resumes/components/PublicResumeView.tsx
// Update publicPdfDocument useMemo (around line 159-192):
const publicPdfDocument = useMemo(
  () => (
    <Document>
      <ResumePDF
        header={resume.header}  // NEW: pass saved header
        name={undefined}         // Not needed when header provided
        email={undefined}
        phone={undefined}
        address={undefined}
        // ... rest unchanged
      />
    </Document>
  ),
  [resume.header, /* other deps */],
);
```

### Frontend: Passing header to HTML template
```typescript
// client/src/features/resumes/components/PublicResumeView.tsx
// Update HtmlTemplate call (around line 261-276):
<HtmlTemplate
  header={resume.header}   // NEW: pass saved header
  name={undefined}         // Not needed when header provided
  email={undefined}
  phone={undefined}
  address={undefined}
  job={resume.job}
  // ... rest unchanged
/>
```

### Verified: Clickable links already exist
```typescript
// HTML templates (ClassicHtml.tsx lines 127-143):
{contact.href ? (
  <a
    href={contact.href}
    target={contact.key === 'linkedin' || contact.key === 'website' ? '_blank' : undefined}
    // ...
  >
    {contact.text}
  </a>
) : ...}

// PDF templates (ClassicTemplate.tsx lines 40-46):
{contact.href ? (
  <Link src={contact.href} style={tw('text-xs text-gray-600')}>
    {contact.text}
  </Link>
) : ...}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| User profile data in public API | Resume-owned header fields | Phase 88 (this phase) | Public resumes now use saved header |
| Individual name/email/phone props | header prop with ResumeBuilderHeader | Phase 87 builder preview | Unified header handling |
| Separate link generation | resolveTemplateHeader utility | Phase 86 foundation | Consistent clickable links |

**Already implemented (Phase 87):**
- Builder preview uses saved header via resolveTemplateHeader
- Templates render clickable links (mailto:, tel:, URLs)

**This phase completes:**
- Public API returns header fields
- Public view uses saved header
- PDF export uses saved header

## Open Questions

1. **Should we keep user object in API response?**
   - What we know: Current API returns user with fullName/email, but we want to deprecate profile fallback
   - What's unclear: Is there any other user data needed in public API?
   - Recommendation: Keep user object minimal or empty - only resume-owned header matters

2. **What happens when header is completely empty?**
   - What we know: resolveTemplateHeader returns empty displayName and contacts array
   - What's unclear: Should public view show a placeholder or hide header entirely?
   - Recommendation: Hide header entirely (match Phase 87 behavior: "Hide if Blank")

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest |
| Config file | client/vitest.config.ts |
| Quick run command | `npm run test:ci -- --run client/src/features/resumes/components/PublicResumeView.test.tsx` |
| Full suite command | `npm run test:ci` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|--------------|
| FMT-02 | Clickable contact links in PDF export | Integration | `npm run test:ci -- --run client/src/features/resumes/components/ResumePDF.test.tsx` | Yes |
| REND-02 | PDF export uses saved header | Integration | Same as above | Yes |
| REND-03 | Public view uses saved header | Integration | `npm run test:ci -- --run client/src/features/resumes/components/PublicResumeView.test.tsx` | Yes |
| REND-04 | Public API returns header fields | Unit | Server tests for public-resumes.controller | Needs verification |

### Sampling Rate
- **Per task commit:** Run affected component tests
- **Per wave merge:** Full suite
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- None - existing test infrastructure covers this phase
- PublicResumeView.test.tsx exists and tests loading/rendering
- ResumePDF.test.tsx exists and tests PDF rendering
- Template tests exist in templates/__tests__/

## Sources

### Primary (HIGH confidence)
- `client/src/features/resumes/utils/templateHeader.ts` - Header resolution logic, clickable link generation
- `client/src/features/resumes/components/ResumePDF.tsx` - Already accepts header prop
- `client/src/features/resumes/components/templates/ClassicHtml.tsx` - HTML template with clickable links
- `client/src/features/resumes/components/resume-pdf/templates/ClassicTemplate.tsx` - PDF template with Link component
- `server/src/resumes/public-resumes.controller.ts` - Current API implementation

### Secondary (MEDIUM confidence)
- `client/src/features/resumes/components/PublicResumeView.tsx` - Current frontend data flow
- `client/src/features/resumes/utils/templateRegistry.ts` - Template props interface

### Tertiary (LOW confidence)
- N/A - all sources are direct code references

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - no new dependencies, existing pipeline already supports this
- Architecture: HIGH - clear data flow, resolveTemplateHeader handles complexity
- Pitfalls: HIGH - all pitfalls identified from code review

**Research date:** 2026-03-15
**Valid until:** 30 days (stable implementation pattern)
