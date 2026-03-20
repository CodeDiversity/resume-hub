# Phase 72 Context: Template Library

## Overview
Phase 72 focuses on building a robust, maintainable registry for resume templates and implementing the first three core styles: Classic, Modern, and Minimal. We are introducing `react-pdf-tailwind` to allow for modern styling workflows within the `@react-pdf/renderer` ecosystem.

## Decisions

### Layout Density & Spacing
- **Classic:** High density with narrow margins (0.5") to maximize content for long resumes.
- **Minimal:** Spacious layout with generous margins (1") and increased line-height (1.4-1.5) for readability.
- **Modern:** Balanced layout with standard margins (0.75").
- **Vertical Rhythm:** Section headers in all templates will have 12pt-16pt of space above to clearly group content.

### Typography Scale & Hierarchy
- **Modern:** Large headings (14pt+) for strong visual distinction.
- **Classic:** Conservative headings (11pt-12pt) for a traditional look.
- **Minimal:** Focuses on clean typography with standard sizes but uses indentation (20pt) for content to create hierarchy.
- **Name Prominence:** User's name should be 20pt+ and bold in all templates.

### Theme Color Application Strategy
- **Modern:** Applied to headers, name, horizontal dividers (0.5pt), and bullet points.
- **Classic:** Applied to headers and name only.
- **Minimal:** Applied to the user's name only for a "splash" of color.
- **Accessibility:** Use `tinycolor2` to automatically darken light theme colors (like yellow) when applied to text to ensure readability and contrast.

### ATS Safety & Visual Elements
- **Classic:** "Ultra-Safe" — Zero visual elements like lines, boxes, or background colors. Strictly text-based.
- **Modern:** "Professional Flair" — Uses thin (0.5pt) horizontal dividers between major sections. No background fills or boxes.
- **Minimal:** "Indented Style" — Uses side-by-side labels (labels on the left, content on the right) where possible, but implemented as a single-column top-down flow to ensure 100% ATS compatibility.
- **Backgrounds:** All templates use a white background only. No boxes or shaded headers.

### Template Registry Architecture
- **Location:** `client/src/features/resumes/utils/templateRegistry.ts`.
- **Structure:** Simple object mapping `ID -> Component`.
- **Fallback:** Defaults to the `classic` template if an invalid or missing `templateId` is provided.

## Code Context
- **Tailwind Helper:** `client/src/features/resumes/components/resume-pdf/utils/tailwind.ts` handles font registration and `createTw` configuration.
- **Shared Components:** `client/src/features/resumes/components/resume-pdf/shared/` contains refactored components for Header, Section, and BulletList.
- **Data Model:** `Resume` model includes `templateId`, `themeColor`, and `fontFamily` (persisted since Phase 71).
- **Dependency:** Requires `react-pdf-tailwind` and `tinycolor2`.

## Deferred Ideas
- **Two-Column Sidebars:** Explicitly excluded to maintain high ATS parsing success rates.
- **Custom Section Registry:** Deferred until a specific need for template-specific section overrides arises.
