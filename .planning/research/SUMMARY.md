# Research Summary: Multiple Resume Templates

**Date:** 2026-03-10
**Milestone:** v3.6 Multiple Resume Templates

## The Core Strategy
Adding multiple resume templates requires separating the data (ResumeData) from the presentation (Templates) using a Component Registry pattern. We must balance visual aesthetics with ATS readability, relying on `react-pdf-tailwind` to bridge standard styling practices into `@react-pdf/renderer`'s constrained environment. 

## Key Findings

### 1. Technology Additions
- **`react-pdf-tailwind` (^2.3.0):** Crucial addition to allow styling PDF templates using Tailwind utility classes, drastically reducing the friction of styling within `@react-pdf/renderer`.
- **Database Extension:** A new `templateId` (String) field is needed on the `Resume` model in Prisma to persist user selections.

### 2. Architecture & Integration
- **Component Registry:** Create a central `templateRegistry.ts` mapping `templateId`s to specific React components (e.g., `ClassicTemplate`, `ModernTemplate`, `MinimalTemplate`).
- **Integration Points:**
  - Backend `create/update Resume` endpoints must handle `templateId`.
  - Frontend Resume Builder needs a Template Selection UI (using MUI Cards/ImageLists for previews).
  - The `ExportPDFButton` and `PublicResumeView` must dynamically render the component from the registry based on the stored `templateId`.

### 3. Feature Scope
- **Table Stakes:** 3+ distinct templates, live preview, PDF export, and persistence of selection.
- **Differentiators (Optional):** Theme color customization and font family selection (from a safe list).
- **Out of Scope / Anti-Features:** Full WYSIWYG drag-and-drop editors or custom font uploads (too complex, breaks PDFs and ATS parsers).

### 4. Critical Risks & Pitfalls
- **ATS Parsing Failures:** Complex graphic layouts (multi-column, icons) often fail ATS systems. All templates must prioritize a clean text flow.
- **Bundle Bloat:** PDF libraries and multiple template components are heavy. Use dynamic imports if the template count grows beyond ~5.
- **Rendering Engine Constraints:** Remember that `@react-pdf/renderer` does NOT support standard CSS Flexbox/Grid fully. Design templates specifically for its primitives (`View`, `Text`, `Page`).

## Recommended Build Order
1. **Phase 1 (Foundation):** Update Prisma schema (`templateId`), backend endpoints, and install `react-pdf-tailwind`.
2. **Phase 2 (Templates):** Build the `templateRegistry` and 3 core template components (Classic, Modern, Minimal).
3. **Phase 3 (UI & Integration):** Build the Template Selection UI in the Resume Builder.
4. **Phase 4 (Export & Public):** Sync the `ExportPDFButton` and Public View to use the selected template.