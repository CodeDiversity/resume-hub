# Phase 127: opportunity to refactor the tempalte for resume feature and make it more seamless to add new templates in the future - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-22
**Phase:** 127-opportunity-to-refactor-the-tempalte-for-resume-feature-and-make-it-more-seamless-to-add-new-templates-in-the-future
**Areas discussed:** Registration consolidation, PDF/HTML coupling, TemplateGallery, File structure, Shared/client boundary, Migration strategy

---

## Registration Approach

| Option | Description | Selected |
|--------|-------------|----------|
| TemplateDefinition in each folder (Recommended) | Each template folder has its own definition object. Single index imports them all. Self-documenting, co-located with implementation. | ✓ |
| Centralized templateRegistry only | Keep current structure but require all metadata in templateRegistry.ts. Simpler but all imports still centralized. | |
| Auto-import via filesystem | Templates auto-discover via Vite/webpack convention. Drop a file, it's registered. Magic but harder to debug. | |

**User's choice:** TemplateDefinition in each folder (Recommended)

---

## PDF/HTML Coupling

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, always require both (Recommended) | Every template gets both PDF and HTML. Preview and print stay in sync. More work but fewer edge cases. | ✓ |
| Allow PDF-only with fallback | PDF required, HTML optional. Missing HTML falls back to PDF for preview. Faster template creation. | |

**User's choice:** Yes, always require both (Recommended)

---

## TemplateGallery Dynamic Rendering

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, dynamic from registry (Recommended) | TemplateGallery maps over templateDefinitions. Adding template auto-updates gallery. Single source of truth. | ✓ |
| Keep Gallery hardcoded | Keep TEMPLATES array separate for explicit control. Extra step to update gallery. | |

**User's choice:** Yes, dynamic from registry (Recommended)

---

## File Structure

| Option | Description | Selected |
|--------|-------------|----------|
| Per-template folders with definition (Recommended) | templates/ClassicTemplate/definition.ts + ClassicHtml.tsx. Self-contained, easy to add/remove. | ✓ |
| Keep flat folders, separate definition file | Keep templates/ flat. Add templates/definitions.ts that exports all definitions. Less restructuring. | |

**User's choice:** Per-template folders with definition (Recommended)

---

## Shared/Client Boundary

| Option | Description | Selected |
|--------|-------------|----------|
| Keep TemplateId type in shared (Recommended) | Server validates templateId against ALLOWED_TEMPLATE_IDS. Client derives registry from same source. Type safety at boundary. | ✓ |
| Derive from templateRegistry | Remove ALLOWED_TEMPLATE_IDS. Type inferred from templateRegistry keys. Single source in client. | |

**User's choice:** Keep TemplateId type in shared (Recommended)

---

## Migration Strategy

| Option | Description | Selected |
|--------|-------------|----------|
| Incremental one-by-one (Recommended) | Migrate Classic first, test, repeat. App works throughout. Each template is a checkpoint. | ✓ |
| Big bang migration | Move all 6 templates in one shot. Clean but riskier. Requires full testing. | |

**User's choice:** Incremental one-by-one (Recommended)

---

## Claude's Discretion

The following were left to implementation discretion:
- Exact folder structure naming (PascalCase vs kebab-case for folder names)
- Whether definition.ts is `index.ts` or named explicitly
- Specific migration order after Classic (user approved incremental but order is flexible)

## Deferred Ideas

None — discussion stayed within phase scope.
