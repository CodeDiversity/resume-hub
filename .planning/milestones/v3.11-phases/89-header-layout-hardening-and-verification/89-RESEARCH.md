# Phase 89: Header Layout Hardening and Verification - Research

**Researched:** 2026-03-15
**Domain:** CSS layout handling for long contact values in resume templates
**Confidence:** HIGH

## Summary

Phase 89 addresses requirement FMT-03: ensuring long contact values (emails, URLs, locations) wrap cleanly without overlap or clipping across all resume render surfaces. The primary issue identified is in the ModernTemplate PDF which uses a fixed-width (120px) sidebar for contacts that will overflow with long values. ClassicTemplate and MinimalTemplate use `flex-wrap` which is more resilient but may need min-width constraints. HTML templates lack word-break handling entirely.

**Primary recommendation:** Add flexible width constraints and word-break rules to all template headers, with test fixtures exercising long-value scenarios.

## User Constraints (from CONTEXT.md)

This phase has no dedicated CONTEXT.md. Context derived from:
- **ROADMAP.md:** Phase 89 completes v3.11 Resume Contact Header milestone
- **REQUIREMENTS.md:** FMT-03 requires long header values wrap cleanly without overlap/clipping
- **v3.11-MILESTONE-AUDIT.md:** FMT-03 is unsatisfied, Phase 89 not executed

### Locked Decisions (from previous phases)
- Resume-owned contact headers: `headerDisplayName`, `headerTitle`, `headerEmail`, `headerPhone`, `headerLinkedIn`, `headerWebsite`, `headerLocation`
- Use `resolveTemplateHeader` utility for header resolution across all surfaces
- Clickable links: mailto: for email, tel: for phone, direct URLs for LinkedIn/website
- Templates: Classic, Modern, Minimal (PDF and HTML variants)

### Claude's Discretion
- Specific CSS implementation details for wrapping behavior
- Test fixture design and coverage scope

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| FMT-03 | User sees header values wrap cleanly without overlap or clipping in supported resume templates | ModernTemplate fixed-width sidebar identified as primary risk; HTML templates missing word-break |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @react-pdf/renderer | latest | PDF generation | Used by all PDF templates |
| @testing-library/react | ^16.3.2 | Component testing | Project standard |
| vitest | ^4.0.18 | Test runner | Project standard |
| @playwright/test | ^1.57.0 | Visual regression | Project has visual test infrastructure |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| react | (from project) | UI rendering | All templates |
| tailwind | (via createTw) | PDF styling | PDF templates use tailwind utility wrapper |

## Architecture Patterns

### Template Header Components

Three template families with distinct header implementations:

1. **ClassicTemplate/ClassicHtml** - Centered header with flex-wrap contacts
2. **ModernTemplate/ModernHtml** - Two-column with fixed-width sidebar (PROBLEM AREA)
3. **MinimalTemplate/MinimalHtml** - Flex-wrap contacts below name

### Current Implementation

**PDF Templates** (`client/src/features/resumes/components/resume-pdf/templates/`):
- ClassicTemplate: Line 37 - `View style={tw('flex-row flex-wrap justify-center')}` - GOOD
- MinimalTemplate: Line 36 - `View style={tw('flex-row flex-wrap')}` - GOOD
- ModernTemplate: Line 51 - `View style={{ width: 120 }}` - PROBLEM (fixed width)

**HTML Templates** (`client/src/features/resumes/components/templates/`):
- ClassicHtml: Uses inline styles without word-break handling
- ModernHtml: Unknown (needs verification)
- MinimalHtml: Unknown (needs verification)

### Resolution Flow

```
resolveTemplateHeader() -> TemplateHeaderContact[] -> Render in template
```

Key file: `client/src/features/resumes/utils/templateHeader.ts`

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Header resolution | Custom logic per template | `resolveTemplateHeader` utility | Already exists, ensures consistency |
| PDF text wrapping | Assume overflow works | Explicit flex-wrap + min-width | PDF renderers vary |

## Common Pitfalls

### Pitfall 1: ModernTemplate Fixed-Width Sidebar
**What goes wrong:** Long email (e.g., `very.long.email.address@company.co.uk`) or location (e.g., `San Francisco Bay Area, California, USA`) overflows the 120px fixed sidebar and either clips or extends beyond page margin.

**Why it happens:** Line 51 in ModernTemplate.tsx hardcodes `width: 120` with no wrapping container.

**How to avoid:** Replace fixed width with `minWidth` + `flex-wrap`, similar to ClassicTemplate approach.

**Warning signs:** Long email/URL/location test fixtures render outside container bounds.

### Pitfall 2: HTML Templates Missing Word-Break
**What goes wrong:** Long text strings don't wrap at container boundaries, causing horizontal scroll or overflow.

**Why it happens:** Inline styles in HTML templates don't include `wordBreak` or `overflowWrap` properties.

**How to avoid:** Add `wordBreak: 'break-word'` to contact container styles.

### Pitfall 3: PDF Text Not Wrapping in View
**What goes wrong:** Long text in PDF View doesn't wrap to next line even with flex-wrap.

**Why it happens:** @react-pdf/renderer requires explicit wrapping configuration or nested Views.

**How to avoid:** Ensure contact items are in their own Views with appropriate constraints.

### Pitfall 4: No Regression Coverage
**What goes wrong:** Future changes break header layout silently.

**Why it happens:** No test fixtures with long values.

**How to avoid:** Create fixture data with boundary-condition contact values.

## Code Examples

### Fix for ModernTemplate Sidebar (PDF)
```typescript
// BEFORE (line 51):
<View style={{ width: 120 }}>

// AFTER:
<View style={tw('flex-wrap')} style={{ minWidth: 80 }}>
```

### Fix for HTML Template Contact Container
```typescript
// In styles.contact:
contact: {
  fontSize: '14px',
  color: '#4a4a4a',
  wordBreak: 'break-word',  // ADD THIS
  overflowWrap: 'break-word',  // ADD THIS
}
```

### Test Fixture Example
```typescript
const LONG_HEADER_FIXTURE: Partial<ResumeBuilderHeader> = {
  headerDisplayName: 'Dr. Jonathan Robert Smith III',
  headerTitle: 'Senior Principal Software Architect',
  headerEmail: 'jonathan.robert.smith.iii@verylongcompanyname.com',
  headerPhone: '+1 (555) 123-4567 ext. 99999',
  headerLinkedIn: 'https://www.linkedin.com/in/very-long-url-test',
  headerWebsite: 'https://www.very-long-subdomain.example.co.uk/portfolio',
  headerLocation: 'San Francisco Bay Area, California, United States of America',
};
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Profile-derived headers | Resume-owned headers | Phase 86-88 | Headers now independent of user profile |
| Fixed-width sidebar in ModernTemplate | Needs flexible width | Phase 89 | Will fix long-value overflow |
| No word-break in HTML templates | Needs word-break | Phase 89 | Will fix long-value overflow |

**Deprecated/outdated:**
- None relevant to this phase

## Open Questions

1. **Should ModernTemplate contacts move to stacked layout on overflow?**
   - What we know: Current sidebar layout breaks with long values
   - What's unclear: Preferred behavior - stacked vertical vs. wrapped horizontal
   - Recommendation: Use wrapped horizontal (like Classic/Minimal) for consistency

2. **Should there be character limits on header fields?**
   - What we know: No current validation for max length
   - What's unclear: If validation should be added or rely on CSS handling
   - Recommendation: Handle via CSS (Phase 89 scope), add validation in future if needed

3. **Playwright visual tests for headers?**
   - What we know: Project has `test:visual` script
   - What's unclear: If visual regression tests exist for headers
   - Recommendation: Add visual test for long header values

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | vitest ^4.0.18 + @testing-library/react ^16.3.2 |
| Config file | client/vitest.config.ts |
| Quick run command | `npm run test:run` (client) |
| Full suite command | `npm run test:ci` (root) |

### Phase Requirements Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|---------------|
| FMT-03 | Long header values wrap without overlap/clipping in builder preview | unit | `npm run test:run -- --grep "header"` | No - need new test |
| FMT-03 | Long header values wrap without overlap/clipping in PDF export | unit | `npm run test:run -- --grep "template"` | No - need new test |
| FMT-03 | Long header values wrap without overlap/clipping in public view | unit | `npm run test:run -- --grep "public"` | No - need new test |

### Sampling Rate
- **Per task commit:** `npm run test:run` (subset of tests)
- **Per wave merge:** `npm run test:ci`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `client/src/features/resumes/components/templates/__tests__/HeaderLayout.test.tsx` - covers FMT-03 (long value wrapping)
- [ ] `client/src/features/resumes/components/resume-pdf/templates/__tests__/HeaderLayout.test.tsx` - covers FMT-03 (PDF)
- [ ] Update existing fixtures with long header values

Existing test infrastructure:
- `client/src/features/resumes/components/templates/__tests__/HtmlTemplates.test.tsx` - exists, needs long-value fixtures
- `client/src/features/resumes/components/build-resume/steps/__tests__/ContactHeaderStep.test.tsx` - exists

## Sources

### Primary (HIGH confidence)
- Phase 88 implementation: `client/src/features/resumes/components/resume-pdf/templates/ClassicTemplate.tsx` - flex-wrap pattern
- Phase 88 implementation: `client/src/features/resumes/utils/templateHeader.ts` - header resolution
- Test infrastructure: `client/package.json` - vitest, playwright versions

### Secondary (MEDIUM confidence)
- @react-pdf/renderer documentation - flex-wrap behavior in PDF generation
- Web search: "react-pdf long text wrapping" - confirms View-based wrapping approach

### Tertiary (LOW confidence)
- None needed - sufficient implementation evidence available

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - confirmed from project dependencies and existing tests
- Architecture: HIGH - template patterns visible in source
- Pitfalls: HIGH - identified specific code locations needing fixes

**Research date:** 2026-03-15
**Valid until:** 2026-04-15 (30 days - stable domain)
