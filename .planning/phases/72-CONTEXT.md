# Phase 72 Context: Template Library

## Overview
Phase 72 focuses on building a robust, maintainable registry for resume templates and implementing the first three core styles: Classic, Modern, and Minimal. We are introducing `react-pdf-tailwind` to allow for modern styling workflows within the `@react-pdf/renderer` ecosystem.

## Decisions

### Template Registry Architecture
- **Location:** Centralized utility file (`client/src/features/resumes/utils/templateRegistry.ts`).
- **Structure:** Simple object mapping `ID -> Component`.
- **Metadata:** Minimalist approach; the registry stores only the component reference.
- **Fallback:** Defaults to the `classic` template if an invalid or missing `templateId` is provided.

### react-pdf-tailwind Integration
- **Configuration:** Each template defines its own Tailwind configuration instance to allow for unique design systems and constraints.
- **Dynamic Styling:** 
  - **Theme Color:** Applied via an "Inline Style Mix" strategy (Tailwind for layout/base, inline `style` for dynamic color overrides).
  - **Font Family:** Applied using Tailwind classes mapped to a safe list of ATS-compliant fonts.
  - **Contrast:** Includes a utility to automatically adjust text contrast (light/dark) based on the user's selected theme color.

### Visual Identity of Templates (STRICT SINGLE-COLUMN)
- **Classic:** Traditional, single-column, top-down ATS layout.
- **Modern:** Bold single-column layout using distinct horizontal dividers and emphasized typography for headers. No sidebars.
- **Minimal:** Clean single-column layout with left-aligned section labels and indented content, focusing on whitespace and vertical flow. No sidebars.
- **Shared Elements:** All templates share a consistent Header component and restrict color application to accents (headings/borders) to ensure ATS readability.

### Component Reusability
- **Shared Sections:** Implemented as prop-driven components that accept Tailwind classes for template-specific styling.
- **Bullets:** Uses a globally consistent `BulletList` component for uniformity across all templates.
- **Structural Wrapper:** Employs a global `Section` wrapper to enforce consistent vertical rhythm and header styling.
- **Simplicity First:** Templates directly import shared components without a complex override registry for the initial implementation.

## Code Context
- **Primary Integration Point:** `client/src/features/resumes/components/ResumePDF.tsx`.
- **Existing Assets:** `client/src/features/resumes/components/resume-pdf/` contains the current layout and sections which will be refactored into the registry.
- **New Dependency:** `react-pdf-tailwind` must be installed.
- **Data Model:** `Resume` model already includes `templateId`, `themeColor`, and `fontFamily` (from Phase 71).

## Deferred Ideas
- **Two-Column Layouts:** Explicitly excluded to maintain high ATS parsing success rates.
- **Custom Section Registry:** Deferred until a specific need for template-specific section overrides arises.
