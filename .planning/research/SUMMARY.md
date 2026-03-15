# Project Research Summary

**Project:** Resume Hub
**Domain:** Resume builder contact-header redesign
**Researched:** 2026-03-15
**Confidence:** HIGH

## Executive Summary

Research across mainstream resume builders and the current codebase points to a straightforward product direction: the visible resume header should be resume-owned, contact-first, and consistent across every output surface. The current app behavior of showing internal metadata such as resume name and target job in the header is out of step with normal resume conventions, while per-resume contact data aligns with how users expect tailored resumes to behave.

The recommended implementation is to extend the existing resume contract instead of adding new infrastructure. Store a per-resume contact snapshot, edit it in the builder, normalize it once for rendering, and feed that same normalized model into builder preview, PDF export, and public/shared resume views. The main risks are cross-surface drift, unsafe link handling, long-value layout failures, and public/shared pages continuing to source contact data from the live profile.

## Key Findings

### Recommended Stack

Stay on the current stack and avoid new dependencies. Use the existing React/RTK Query builder, Express/Prisma persistence layer, shared Zod resume schemas, and `@react-pdf/renderer` export flow.

**Core technologies:**
- Existing shared resume schema: one source of truth for the contact-header contract
- Existing resume CRUD + Prisma model: persist the resume-owned contact snapshot
- Existing `@react-pdf/renderer` flow: preserve clickable contact links in preview/export

### Expected Features

Resume-header table stakes are clear: name-first presentation, standard contact methods, compact layout, and clickable links in exports/shared views. Location should be city/state or city/country rather than a full address.

**Must have (table stakes):**
- Per-resume editable contact header section
- Name, email, phone, LinkedIn, website, and location support
- Consistent header rendering across builder preview, PDF export, and public/shared resumes
- Clickable and validated contact links
- Internal resume metadata retained but removed from rendered headers

**Should have (competitive):**
- Human-friendly display labels for long links
- Optional professional title under the name

**Defer (v2+):**
- Custom extra links such as GitHub or Behance
- Per-field public visibility/privacy controls
- Region-specific header variants

### Architecture Approach

Add a resume-owned contact model, extend the shared resume schema, then wire that data through builder editing, persistence, and every renderer. Use one contact formatter/presenter so HTML, PDF, and public/shared views all consume identical ordered header items.

**Major components:**
1. Shared contact contract — validates and transports the resume-owned header data
2. Builder editor + mapping — captures and saves the new contact fields
3. Shared renderer formatting — keeps preview, PDF, and public outputs aligned
4. Public resume payload update — stops sourcing visible contact info from the live profile

### Critical Pitfalls

1. **Unsafe contact links** — normalize and validate all contact URLs/protocols before rendering
2. **Long-value layout failures** — verify wrapping with pathological fixtures in every template and PDF
3. **PDF text without clickable links** — use PDF link primitives and export verification
4. **Public/shared profile drift** — render from resume-owned contact data only
5. **Cross-surface inconsistency** — use one contact DTO and formatter across all outputs

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 86: Resume Header Data Foundation
**Rationale:** The contract and persistence model must exist before builder editing or rendering can stay consistent.
**Delivers:** Resume-owned contact schema, persistence, DTO updates, validation, and internal metadata separation.
**Addresses:** Editable header data, safe links, per-resume ownership.
**Avoids:** Unsafe links, profile fallback, API drift.

### Phase 87: Builder Contact Editing and Preview
**Rationale:** Once the data model exists, the builder can collect the new fields and stop showing placeholder/internal header content.
**Delivers:** New builder section/expanded personal-info step, draft hydration, save flows, and real preview rendering.
**Uses:** Shared contact model and formatter.
**Implements:** Builder-side UX and state mapping.

### Phase 88: PDF and Public Resume Rendering
**Rationale:** Rendering integration should follow the saved data path so every output uses the same stored header.
**Delivers:** Template updates, clickable PDF links, public/shared resume header migration to resume-owned fields, and layout hardening.
**Implements:** Shared formatter across template surfaces.

### Phase 89: Cross-Surface Verification
**Rationale:** This milestone has high regression risk because the same data appears in multiple outputs.
**Delivers:** Fixture-based tests across builder preview, public/shared pages, and PDF export plus long-value regression coverage.

### Phase Ordering Rationale

- Foundation comes first because every downstream change depends on the stored contract.
- Builder editing precedes rendering integration so there is a real saved data path to test.
- Public and PDF rendering are grouped because they share the same consistency risk.
- Verification is a dedicated final phase because cross-surface drift is the most likely failure mode.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 88:** PDF/public rendering details if current template plumbing is more fragmented than expected

Phases with standard patterns (skip research-phase):
- **Phase 86:** Schema/persistence/validation
- **Phase 87:** Builder form/state wiring
- **Phase 89:** Regression coverage based on existing test infrastructure

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Existing stack already fits the feature well |
| Features | HIGH | Resume-header conventions are well established across current products |
| Architecture | HIGH | Current codebase already exposes the main integration points |
| Pitfalls | HIGH | Risks are specific and directly tied to current renderer/data ownership split |

**Overall confidence:** HIGH

### Gaps to Address

- Decide during planning whether professional title belongs in v3.11 or stays deferred.
- Confirm whether the data model uses explicit columns or a tightly typed nested object on `Resume`.

## Sources

### Primary (HIGH confidence)
- https://react-pdf.org/components — PDF link support
- https://react-pdf.org/advanced — PDF rerender/wrapping behavior
- https://resume.io/blog/resume-contact-information — standard resume header conventions
- https://zety.com/blog/resume-contact-information — standard resume header conventions
- https://docs.rxresu.me/guides/json-resume-schema — structured resume contact modeling

### Secondary (MEDIUM confidence)
- https://novoresume.com/career-blog/contact-information-on-resume — contact-field expectations
- https://novoresume.com/career-blog/how-to-use-novoresume — clickable export behavior
- https://developers.enhancv.com/api/resume-structure/ — structured link/header modeling
- https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html — safe link rendering guidance

---
*Research completed: 2026-03-15*
*Ready for roadmap: yes*
