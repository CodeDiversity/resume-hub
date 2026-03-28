# Phase 110: Modern Template Refinement - Research

**Researched:** 2026-03-19
**Domain:** React-PDF template styling refinement
**Confidence:** HIGH

## Summary

Phase 110 is a visual polish/refinement of the existing Modern template in the Resume Hub PDF rendering pipeline. The primary goal is to remove the dated "Resume Snapshot" label, refine contact pill styling (outlined, not filled), establish clear typographic hierarchy with accent underlines on section headings, and ensure consistent section spacing throughout. All changes are scoped to CSS/style modifications within existing components -- no structural changes to the template.

**Primary recommendation:** Modify `ModernTemplate.tsx` (ModernHeader component) and `PDFSection.tsx` (modern variant styling) to implement the specified design refinements. The exact pixel values are left to planner's discretion per user decisions.

## User Constraints (from CONTEXT.md)

### Locked Decisions
- Remove "Resume Snapshot" label entirely -- no replacement label
- Contact pills: refined outlined pills (no white background fill, use colored outline only with theme color)
- Section headings: uppercase with accent underline (editorial style)
- Overall aesthetic: clean minimal, lots of white space, professional and uncluttered

### Claude's Discretion (Options to Research and Recommend)
- Exact pixel/tailwind values for spacing and typography sizing
- Specific underline thickness and offset
- Pill border width and color opacity
- Header card padding values
- Transition/hover states (if any for PDF)

### Deferred Ideas (OUT OF SCOPE)
- None -- discussion stayed within TPL-01 scope

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| TPL-01 | Modern template visual design improved | Findings below enable all 5 success criteria |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @react-pdf/renderer | 4.3.2 | PDF document rendering | Only viable React-to-PDF solution |
| react-pdf-tailwind | 3.0.0 | Tailwind-to-PDF-style bridge | Used throughout project via `createTw` |
| @vitejs/plugin-react | 5.1.4 | Vite React plugin | Project standard |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| vitest | 4.0.18 | Unit testing | Component-level tests |
| @testing-library/react | 16.3.2 | React component testing | Test rendering |
| @testing-library/jest-dom | 6.9.1 | DOM assertion matchers | Test assertions |

**Installation:** No new packages required -- all dependencies already in project.

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/resumes/components/resume-pdf/
├── templates/
│   ├── ModernTemplate.tsx      # ModernHeader component (lines 14-77) needs refinement
│   ├── ClassicTemplate.tsx     # Reference for comparison
│   └── MinimalTemplate.tsx     # Reference for comparison
├── shared/
│   └── PDFSection.tsx          # Section wrapper with variant="modern" styling (needs underline change)
├── sections/
│   ├── ExperienceSection.tsx
│   ├── ProjectsSection.tsx
│   ├── EducationSection.tsx
│   ├── SkillsSection.tsx
│   └── ...
└── utils/
    ├── tailwind.ts             # createTw utility
    └── fontLoader.ts
```

### Pattern 1: Template Component with Variant Prop
**What:** Templates pass `sectionVariant="modern"` to section components which forward it to `PDFSection`.
**When to use:** When section components need different styling per template.
**Current implementation:** Works correctly -- no changes needed to prop flow.

### Pattern 2: ModernHeader Component (Lines 14-77 of ModernTemplate.tsx)
**What:** Self-contained header sub-component with inline styles.
**Current issues:**
- Line 37-39: "Resume Snapshot" label must be removed
- Line 56: White background fill on pills (`backgroundColor: '#ffffff'`) must be removed
- Line 62: Gray border (`borderColor: '#e5e7eb'`) should become theme color outline

**Target changes:**
```tsx
// Current pill styling (lines 53-73):
{
  backgroundColor: '#ffffff',     // REMOVE
  borderRadius: 999,
  paddingVertical: 5,
  paddingHorizontal: 10,
  marginBottom: index < contacts.length - 1 ? 6 : 0,
  borderWidth: 1,
  borderColor: '#e5e7eb',          // CHANGE to themeColor
}

// Target pill styling:
{
  backgroundColor: 'transparent', // or omit entirely
  borderRadius: 999,
  paddingVertical: 5,
  paddingHorizontal: 10,
  marginBottom: index < contacts.length - 1 ? 6 : 0,
  borderWidth: 1.5,               // slightly thicker for outline effect
  borderColor: themeColor,        // theme color outline
}
```

### Pattern 3: PDFSection with Modern Variant (PDFSection.tsx)
**Current:** Section title has small circle bullet (lines 48-60) + borderBottom divider.
**Target:** Replace circle bullet with accent underline below title.

**Current modern divider style (line 35):**
```tsx
{
  borderBottomWidth: 1,
  borderBottomColor: '#d1d5db',
  paddingBottom: 8,
  marginBottom: 14
}
```

**Target modern section heading treatment:** Title with accent underline below it, no circle bullet.
- Title: uppercase, small font, theme color
- Underline: 2px thick, theme color, positioned below title with small gap

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| PDF styling in React | Inline styles without system | react-pdf-tailwind's `createTw` | Already set up, consistent with project |
| Template variant styling | Hardcoded class names | `sectionVariant` prop pattern | Already implemented in all section components |
| Color theming | Hardcoded hex values | `themeColor` prop | Already in place throughout template |

## Common Pitfalls

### Pitfall 1: react-pdf CSS Property Limitations
**What goes wrong:** Some Tailwind classes don't translate to react-pdf styles (e.g., `items-center` on View, `gap` properties).
**Why it happens:** react-pdf uses a subset of CSS properties.
**How to avoid:** Use react-pdf-tailwind's `createTw` and verify styles work by testing the PDF output. Known working: flexbox layout, padding, margin, fontSize, color, borderRadius.
**Warning signs:** PDF rendering looks wrong but code looks correct.

### Pitfall 2: Style Array Merging in react-pdf
**What goes wrong:** Passing multiple style objects in an array can cause unexpected overrides.
**Why it happens:** react-pdf merges style arrays left-to-right.
**How to avoid:** Test style combinations explicitly. The existing code at line 24-33 in ModernTemplate.tsx uses this pattern correctly.

### Pitfall 3: Hardcoded Color Values Inconsistent with Theme
**What goes wrong:** Using `#e5e7eb` (gray-200) for borders when theme color should be used.
**Why it happens:** Copying from ClassicTemplate which uses neutral colors.
**How to avoid:** Ensure all accent/border colors use `themeColor` prop for consistency.

## Code Examples

### createTw Usage (from ModernTemplate.tsx)
```tsx
// Source: client/src/features/resumes/components/resume-pdf/templates/ModernTemplate.tsx:97-105
const tw = createTw({
  theme: {
    extend: {
      fontFamily: {
        sans: [fontFamily],
      },
    },
  },
});
```

### PDFSection Modern Variant (needs change)
```tsx
// Source: client/src/features/resumes/components/resume-pdf/shared/PDFSection.tsx:48-63
{variant === 'modern' ? (
  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
    <View
      style={{
        width: 12,
        height: 12,
        marginRight: 8,
        borderRadius: 999,
        backgroundColor: accentColor,
      }}
    />
    <Text style={[tw('font-bold uppercase'), titleStyle]}>{title}</Text>
  </View>
) : (
  <Text style={[tw('font-bold uppercase'), titleStyle]}>{title}</Text>
)}
```

## State of the Art

### Current Modern Template
- Header card with "Resume Snapshot" label (dated)
- Contact pills with white fill background (inconsistent with "clean minimal" aesthetic)
- Section headings with circle bullet accent (less editorial)
- Section spacing: marginBottom 26 for modern variant

### Target Modern Template
- Header card without label, tighter left-aligned name/title
- Contact pills with transparent background and theme-colored outline
- Section headings with uppercase + accent underline (editorial style)
- Uniform section spacing throughout

**Deprecated/outdated:**
- "Resume Snapshot" label: removed, no replacement
- White pill fill: removed, outline-only style

## Open Questions

1. **Pill border width and opacity**
   - What we know: User wants outline-only, theme color
   - What's unclear: Exact border width (1px vs 1.5px), whether to use opacity variant like `themeColor33`
   - Recommendation: Use 1.5px border with `themeColor` (full opacity) for clear outline effect

2. **Underline thickness for section headings**
   - What we know: User wants "accent underline" editorial style
   - What's unclear: Thickness (1px vs 2px), offset from title
   - Recommendation: 2px underline, 4pt gap below title, full width or short accent line

3. **Header card padding**
   - What we know: Currently padding: 18
   - What's unclear: Whether to reduce for tighter layout or keep same
   - Recommendation: Reduce to 14-16 for tighter, more compact header

4. **Uniform section spacing value**
   - What we know: Currently marginBottom: 26 for modern variant
   - What's unclear: Whether to use 24, 26, or another value
   - Recommendation: Keep 26 for now (already refined for modern), ensure all sections use same value

## Validation Architecture

> Config has `workflow.nyquist_validation: true` -- this section is included.

### Test Framework
| Property | Value |
|----------|-------|
| Framework | vitest 4.0.18 |
| Config file | client/vitest.config.ts |
| Quick run command | `npm test -- --run client/src/features/resumes/components/ResumePDF.test.tsx` |
| Full suite command | `npm test -- --run` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| TPL-01 | Modern template header has no "Resume Snapshot" label | unit | `ResumePDF.test.tsx` (existing, add modern-specific assertion) | No - needs new test |
| TPL-01 | Contact pills render with consistent outlined styling | unit | Same test file | No - needs new test |
| TPL-01 | Section headings show typographic hierarchy | unit | Same test file | No - needs new test |
| TPL-01 | Section spacing consistent | unit | Visual verification (PDF) | N/A |
| TPL-01 | Modern template looks cohesive | smoke | Visual Playwright test | No |

### Sampling Rate
- **Per task commit:** Run affected tests only
- **Per wave merge:** Full vitest suite (`npm test -- --run`)
- **Phase gate:** Visual verification + relevant unit tests green

### Wave 0 Gaps
- [ ] `client/src/features/resumes/components/resume-pdf/templates/__tests__/ModernTemplate.test.tsx` -- covers TPL-01 assertions
- [ ] `client/src/test/setup.ts` -- shared test setup (already exists)
- Framework install: All dependencies already present

## Sources

### Primary (HIGH confidence)
- ModernTemplate.tsx (current implementation) - client/src/features/resumes/components/resume-pdf/templates/ModernTemplate.tsx
- PDFSection.tsx (section variant logic) - client/src/features/resumes/components/resume-pdf/shared/PDFSection.tsx
- react-pdf-tailwind documentation - react-pdf-tailwind npm page

### Secondary (MEDIUM confidence)
- ClassicTemplate.tsx (comparison reference) - same directory
- ResumePDF.test.tsx (testing pattern) - client/src/features/resumes/components/ResumePDF.test.tsx

### Tertiary (LOW confidence)
- N/A

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - all libraries already in project
- Architecture: HIGH - patterns well-established in codebase
- Pitfalls: MEDIUM - react-pdf limitations are known but timing of issues varies

**Research date:** 2026-03-19
**Valid until:** 2026-04-18 (30 days for stable technology)
