# Phase 106: Legal Pages - Context

**Gathered:** 2026-03-18
**Status:** Ready for planning

<domain>
## Phase Boundary

Create Privacy Policy and Terms of Service pages accessible from the application footer. Both pages must be public (no authentication required) and accessible at /privacy and /terms routes. This is for legal compliance before launch.

</domain>

<decisions>
## Implementation Decisions

### Footer Placement
- Footer with legal links appears on BOTH layouts (PublicLayout and MainLayout)
- Simple text links: "Privacy Policy | Terms of Service"
- No other links - keep it minimal for now
- Style matches NavigationBar: raised surface with semantic theme colors

### Page Structure
- Shared layout component for both privacy and terms pages
- Accordion-style expandable sections for content organization
- Full-width centered content container
- Navigation link at top-right (to login/register/home)

### Content Source
- Hardcoded content in separate files (not database)
- Separate content files in /legal directory
- Complete legal text (not placeholder template)
- Content derived from application data collection/usage patterns

### Styling Approach
- Match LandingPage styling (full-page content, not card-based)
- Use semantic theme for colors and typography
- Consistent with existing pages for visual harmony

</decisions>

<specifics>
## Specific Ideas

- "I want it to look like the landing page - clean and simple"
- Footer links should be simple and unobtrusive
- Content should be real legal text, not placeholders
- Accordion sections help users focus on what matters to them

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- PublicLayout component: client/src/layouts/PublicLayout.tsx - handles public pages
- LandingPage: client/src/features/ui/components/LandingPage.tsx - styling reference
- MUI semantic theme: client/src/theme/semanticTheme.ts - consistent styling
- routes.tsx: Route definitions - where to add /privacy and /terms

### Established Patterns
- Public routes use PublicLayout (no auth required)
- Pages typically use MUI components with semantic theme
- NavigationBar uses raised surface styling - footer should match

### Integration Points
- Routes: Add /privacy and /terms to PublicLayout in routes.tsx
- Layout: Add Footer component to both PublicLayout and MainLayout
- Components: Create LegalPageLayout shared component with accordion sections

</code_context>

<deferred>
## Deferred Ideas

- Contact page - future phase
- About page - future phase
- External CMS for legal content - can be added later if needed

</deferred>

---

*Phase: 106-legal-pages*
*Context gathered: 2026-03-18*
