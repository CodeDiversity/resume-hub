# Phase 111: Visual Template Picker - Context

**Gathered:** 2026-03-19
**Status:** Ready for planning

<domain>
## Phase Boundary

Show actual template previews in the TemplateGallery (not abstract colored boxes) when users are selecting a template in the Resume builder's Review & Export step. Users see meaningful previews of layout and typography with sample data.

**Deliverables:**
- TemplateGallery renders actual template previews using HTML
- Previews show realistic sample data (name, contact, work history, skills)
- Previews load efficiently with lazy loading
- Responsive behavior maintained on mobile

</domain>

<decisions>
## Implementation Decisions

### Preview Rendering Approach
- **HTML-based rendering** using existing `ModernHtml`, `ClassicHtml`, `MinimalHtml` components
- Not PDF-based (too heavy for thumbnail previews)
- Render at reduced scale for thumbnail view (e.g., 0.3x or 0.4x)
- Use CSS transforms to scale down the full template
- Container clips overflow to create clean thumbnail appearance

### Sample Data Strategy
- **Realistic sample data** used across all templates:
  - Name: "Alex Chen"
  - Title: "Senior Software Engineer"
  - Email: "alex.chen@email.com"
  - Phone: "(555) 123-4567"
  - Location: "San Francisco, CA"
  - LinkedIn: linkedin.com/in/alexchen
  - Work History: 1-2 entries with realistic company names and bullet points
  - Skills: 4-6 relevant tech skills
- Same sample data applied consistently so templates are comparable
- Data is hardcoded per template (no external fixture needed)

### Preview Interaction Model
- **Thumbnail + hover expand** interaction:
  - Default: Shows scaled-down HTML template preview (static)
  - Hover: Slight scale increase (1.05x) with shadow lift
  - Click: Opens modal with full-size preview
  - Selected template highlighted with colored border
- No video or animation — static preview is sufficient
- Modal can be closed with ESC or click outside

### Lazy Loading Strategy
- Previews lazy-loaded on first scroll into viewport
- Use `loading="lazy"` attribute on preview containers
- Show lightweight skeleton placeholder while loading
- Intersection Observer for efficient viewport detection
- Once loaded, previews remain cached in component state

### Responsive Behavior
- Stack templates vertically on mobile (xs breakpoint)
- Horizontal layout on sm+ breakpoints
- Thumbnails resize proportionally
- Touch-friendly tap targets (full card is tappable)

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `ModernHtml.tsx`, `ClassicHtml.tsx`, `MinimalHtml.tsx` — existing HTML template components that can be rendered at small scale
- `TemplateGallery.tsx` — current abstract thumbnail implementation at lines 9-31 (TEMPLATES data), lines 74-102 (abstract box rendering)
- `ReviewExportStep.tsx` — parent component using TemplateGallery at line 137

### Established Patterns
- Template data shape: `{ name, email, phone, address, header, job, visibleSections, sectionBullets, workHistory, skills, projects, education, training, themeColor, fontFamily }`
- Theme color usage: `themeColor` prop passed to templates for accent colors
- `resolveTemplateHeader()` utility handles contact parsing

### Integration Points
- TemplateGalleryProps: `selectedTemplateId`, `onTemplateChange(templateId)` — minimal interface, easy to extend
- TemplateId type: `'classic' | 'modern' | 'minimal'`
- Parent component (ReviewExportStep) controls selected state

</code_context>

<specifics>
## Specific Ideas

- Template previews should feel like looking at real resumes, not wireframes
- The goal is to help users make confident template selection decisions
- Preview quality matters more than perfect accuracy at small scale

</specifics>

<deferred>
## Deferred Ideas

- None — discussion stayed within TPL-02 scope

</deferred>

---

*Phase: 111-visual-template-picker*
*Context gathered: 2026-03-19*
