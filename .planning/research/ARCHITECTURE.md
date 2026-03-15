# Architecture Research

**Domain:** Resume builder contact-header redesign
**Researched:** 2026-03-15
**Confidence:** HIGH

## Standard Architecture

### System Overview

```text
┌─────────────────────────────────────────────────────────────┐
│                    Builder / Public UI                     │
├─────────────────────────────────────────────────────────────┤
│  PersonalInfoStep  ResumePreview  PublicResumeView         │
│         │                │                │                │
├─────────┴────────────────┴────────────────┴────────────────┤
│                Shared Resume Contact Model                 │
├─────────────────────────────────────────────────────────────┤
│  Builder draft state  RTK Query payloads  Template props   │
├─────────────────────────────────────────────────────────────┤
│                 Express Resume CRUD Layer                  │
│        ResumesService / public resume payload assembly     │
├─────────────────────────────────────────────────────────────┤
│                     Prisma Resume Store                    │
└─────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| Resume contact contract | Own the canonical shape for per-resume header data | Shared schema plus mirrored server DTO updates |
| Builder contact editor | Let user edit/save the per-resume header fields | Extend existing builder draft state and `PersonalInfoStep` |
| Contact formatter/presenter | Normalize display text and clickable links across surfaces | Shared helper returning ordered header items |
| Renderers | Show identical header content in preview, PDF, and public resume | Reuse normalized contact model in HTML and PDF templates |
| Resume persistence | Save and fetch the contact snapshot with the resume | Prisma model + existing resume service flows |

## Recommended Project Structure

```text
client/src/features/resumes/
├── components/build-resume/    # Builder editing workflow and steps
├── components/templates/       # Public/shared HTML resume templates
├── components/resume-pdf/      # PDF resume rendering
├── utils/                      # section mapping, template registry, contact formatting
└── resumesApi.ts               # Shared resume CRUD client

server/src/resumes/
├── resumes.controller.ts       # Authenticated CRUD endpoints
├── public-resumes.controller.ts# Shared/public resume payloads
├── resumes.service.ts          # Persistence logic
└── resumes.dto.ts              # DTO validation

shared/src/
└── resumes.schema.ts           # Shared resume contract
```

### Structure Rationale

- **Shared schema first:** current architecture already relies on a shared resume contract; extending it first prevents client/server drift.
- **Formatter in utils:** one contact formatter reduces duplicate link and wrapping logic across HTML/PDF surfaces.
- **Separate public resume path:** current public/shared resume assembly is distinct and must be updated explicitly rather than assumed to inherit authenticated resume changes.

## Architectural Patterns

### Pattern 1: Resume-Owned Snapshot

**What:** Store contact-header data directly on the resume rather than deriving it from the live user profile.
**When to use:** When each resume can intentionally differ and public/shared output must stay stable over time.
**Trade-offs:** Slightly more data duplication, but dramatically lower coupling and fewer surprise retroactive changes.

### Pattern 2: Shared Contact Normalization

**What:** Build one helper that converts stored contact fields into render-ready items with `displayText` and `href`.
**When to use:** When multiple renderers need the same ordering, formatting, and link behavior.
**Trade-offs:** Small upfront abstraction cost, but avoids HTML/PDF/public divergence.

### Pattern 3: Surface-by-Surface Verification

**What:** Treat builder preview, PDF, and public/shared resume as separate integration targets with shared fixtures.
**When to use:** When one stored model feeds multiple renderers with different layout/link behavior.
**Trade-offs:** More verification work, but it catches the exact drift this milestone is meant to prevent.

## Data Flow

### Request Flow

```text
[User edits contact header]
    ↓
[Builder step state]
    ↓
[RTK Query resume mutation]
    ↓
[Express controller / service]
    ↓
[Prisma resume persistence]
    ↓
[Resume fetch/public payload]
    ↓
[Shared contact formatter]
    ↓
[Preview / PDF / Public renderers]
```

### State Management

```text
[Stored resume contact fields]
    ↓ hydrate
[Builder draft state] <-> [User input changes]
    ↓ save
[Resume mutation payload]
    ↓ refetch/use in renderers
[Preview, PDF, Public views]
```

### Key Data Flows

1. **Edit and save:** user edits contact data in the builder, saves the resume, and receives the stored resume-owned header back.
2. **Render consistency:** the same saved header data feeds builder preview, PDF export, and public/shared resume output.
3. **Internal metadata split:** resume name/target job remain available for app organization but do not flow into the rendered header presenter.

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| Current scale | Monolith with shared schema/utilities is sufficient |
| Higher usage of public resumes | Add stronger regression coverage around caching and public payload invalidation before considering deeper changes |
| Large template expansion | Consider centralizing the header presenter even further if many template variants emerge |

### Scaling Priorities

1. **First bottleneck:** Renderer drift across templates — fix with a shared contact presenter and fixture-based tests.
2. **Second bottleneck:** Public payload inconsistency — fix by making public resume assembly explicitly resume-owned.

## Anti-Patterns

### Anti-Pattern 1: Live Profile Merge

**What people do:** Render resume header from a mix of resume data and current user profile fields.
**Why it's wrong:** One profile edit silently changes old resumes and shared links.
**Do this instead:** Save a per-resume contact snapshot and render from that snapshot only.

### Anti-Pattern 2: Renderer-Specific Header Logic

**What people do:** Format links/order/visibility separately in each template.
**Why it's wrong:** Preview, PDF, and public outputs stop matching.
**Do this instead:** Normalize once, then feed all renderers from the same ordered header model.

## Integration Points

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Shared schema ↔ server DTOs | API contract | Both need updates because this repo keeps separate DTO definitions. |
| Resume service ↔ Prisma model | Direct persistence | Add contact fields and return them from create/update/read flows. |
| Builder draft ↔ section mapping | Direct state serialization | Existing builder workflow needs new draft fields and payload mapping. |
| Public payload ↔ public UI | API payload | Public resume assembly currently bypasses the shared resume shape and must be corrected. |
| Contact formatter ↔ HTML/PDF templates | Direct prop usage | Shared formatter should own item ordering and link normalization. |

## Sources

- Local code references identified in current repo analysis
- https://react-pdf.org/components — PDF link/render support
- https://react-pdf.org/advanced — rerender and wrapping behavior

---
*Architecture research for: Resume builder contact-header redesign*
*Researched: 2026-03-15*
