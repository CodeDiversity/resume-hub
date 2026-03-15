# Stack Research

**Domain:** Resume builder contact-header redesign
**Researched:** 2026-03-15
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Existing React + RTK Query client | Existing repo stack | Builder editing, preview hydration, and shared-view rendering | No new UI stack is needed for a standard resume-header feature; this already owns builder state and public rendering. |
| Existing Express + Prisma server | Existing repo stack | Persist per-resume contact-header data and return it in resume/public payloads | The repo already stores resume-scoped data here; extending the existing resume contract is lower risk than adding a separate service or profile-merge layer. |
| `@react-pdf/renderer` | Existing repo dependency | PDF preview/export with clickable contact links | The app already uses this pipeline, and it supports `Link` primitives plus controlled rerendering across preview/download flows. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Shared Zod resume schemas | Existing repo dependency | Validate one `resume.contact` API shape across client and server | Use for all create/update/read paths so builder, API, and public resume payloads cannot drift. |
| Native HTML input semantics | Platform | Field-level UX (`type="email"`, `type="url"`, `inputMode="tel"`, `autocomplete`) | Use in the builder form rather than adding a new form library. |
| URL/contact normalization helpers | Local utility | Build consistent `mailto:`, `tel:`, and normalized `https://` links | Use one shared helper before rendering any contact data in HTML or PDF. |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| Existing repo test suites | Validate schema, persistence, builder mapping, and rendering | Add regression coverage instead of introducing new tooling. |
| Existing lint pipeline | Catch drift across shared types and render layers | Keep the milestone inside current CI gates. |

## Installation

```bash
# Core
# No new packages required for the recommended approach.

# Supporting
# Reuse existing shared schema, rendering, and form infrastructure.

# Dev dependencies
# No additional dev dependencies required.
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Typed per-resume contact fields on `Resume` | Freeform JSON contact blob | Only use JSON if the contact shape is expected to vary widely in the near term. |
| Shared normalization utility for all renderers | Surface-specific formatting in each template | Only acceptable if there is a deliberate product reason for HTML and PDF headers to differ. |
| Resume-owned contact snapshot | Live fallback to `User` profile data | Only use profile fallback if product intent is that editing profile retroactively updates every resume. |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| New form library for this feature | Adds churn with no real benefit for a fixed set of fields | Existing builder form/state approach |
| HTML-to-PDF/browser print pipeline | Duplicates rendering concerns and diverges from the established PDF path | Existing `@react-pdf/renderer` flow |
| Separate contact schema per surface | Increases drift risk between builder, PDF, and public resume outputs | One shared resume contact contract + normalization layer |
| Full-address-by-default modeling | Current resume guidance discourages full street addresses in standard headers | City/state or city/country location fields |

## Stack Patterns by Variant

**If the field set stays fixed:**
- Use typed nullable columns or a tightly typed object on `Resume`
- Because the expected header fields are stable and benefit from explicit validation

**If future milestones add custom role-specific links:**
- Extend the shared contact model deliberately after the fixed core fields ship
- Because custom/freeform links are a differentiator, not table stakes for this milestone

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| Existing React client | Existing RTK Query/shared schema setup | No stack change required; extend current contracts only. |
| Existing server Prisma model | Existing resume CRUD endpoints | Add fields through the current migration flow. |
| `@react-pdf/renderer` | Existing resume PDF components | Supports clickable links and wrapped text for contact items. |

## Sources

- https://react-pdf.org/components — verified clickable PDF link support
- https://react-pdf.org/advanced — verified existing renderer remains suitable for preview/download updates
- https://www.prisma.io/docs/orm/prisma-client/special-fields-and-types/working-with-json-fields — used to compare typed fields vs JSON storage tradeoffs
- https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete — referenced for native contact-field semantics

---
*Stack research for: Resume builder contact-header redesign*
*Researched: 2026-03-15*
