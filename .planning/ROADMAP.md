# Roadmap: Resume Hub

## Completed Milestones

- [v3.10: AI Feature Flag](milestones/v3.10-ROADMAP.md) (2026-03-15)
- [v3.9: Global AI Bullet Rewrites](milestones/3.9-ROADMAP.md) (2026-03-14)
- [v3.8: AI & Resume Enhancement](milestones/v3.8-ROADMAP.md) (2026-03-13)
- [v3.7: Profile UX Refresh](milestones/v3.7-ROADMAP.md) (2026-03-13)
- [v3.6: Multiple Resume Templates](milestones/v3.6-ROADMAP.md) (2026-03-12)

## Current Milestone: v3.11 Resume Contact Header

**Goal:** Replace the rendered resume header with actual resume contact information and make it editable as a dedicated builder section.

**Phases:** 4
**Requirements mapped:** 12 / 12
**Coverage:** 100% ✓

| # | Phase | Goal | Requirements | Success Criteria |
|---|-------|------|--------------|------------------|
| 86 | Resume Header Data Foundation | Add a resume-owned contact header contract, persistence model, and safe validation so rendered headers stop depending on internal metadata or live profile data. | HEAD-04, FMT-01 | 4 |
| 87 | Builder Contact Editing and Preview | Let users edit the new header fields in the builder and see the saved header in preview. | HEAD-01, HEAD-02, HEAD-03, HEAD-05, REND-01 | 5 |
| 88 | PDF and Public Resume Header Rendering | Complete    | 2026-03-15 | 4 |
| 89 | Header Layout Hardening and Verification | Prove long contact values render cleanly and consistently across supported resume surfaces. | FMT-03 | 4 |

## Phase Details

### Phase 86: Resume Header Data Foundation
**Goal:** Add a resume-owned contact header contract, persistence model, and safe validation so rendered headers stop depending on internal metadata or live profile data.

**Requirements:** HEAD-04, FMT-01

**Success criteria:**
1. Resume data model and shared schemas can store the contact header fields required for v3.11, including optional professional title.
2. Resume create/update/read flows persist and return resume-owned contact header data without relying on global profile fallback.
3. Resume name and target job remain available for internal organization but are excluded from the rendered contact-header model.
4. Automated validation covers email, phone, LinkedIn, and website normalization/rejection behavior.

**Plans:**
3/3 plans complete
- [86-02-logic](./phases/86-resume-header-data-foundation/86-02-logic-SUMMARY.md) - Complete
- [86-03-gap-closure](./phases/86-resume-header-data-foundation/86-03-SUMMARY.md) - Complete

### Phase 87: Builder Contact Editing and Preview
**Goal:** Let users edit the new header fields in the builder and see the saved header in preview.

**Requirements:** HEAD-01, HEAD-02, HEAD-03, HEAD-05, REND-01

**Success criteria:**
1. User can edit resume-owned contact header fields from the builder flow in a dedicated section or expanded personal-info step.
2. User can save name, optional professional title, email, phone, LinkedIn, website, and location for a specific resume.
3. Builder save and reload flows preserve the contact header values for that resume.
4. Builder preview shows the saved contact header instead of placeholder text or internal metadata.
5. Builder UX uses field semantics appropriate to each contact input and communicates optional fields clearly.

**Plans:**
3/3 plans complete
- [87-00-testing](./phases/87-builder-contact-editing-and-preview/87-00-SUMMARY.md) - Complete
- [87-01-builder-step](./phases/87-builder-contact-editing-and-preview/87-01-SUMMARY.md) - Complete
- [87-02-template-rendering](./phases/87-builder-contact-editing-and-preview/87-02-SUMMARY.md) - Complete

### Phase 88: PDF and Public Resume Header Rendering
**Goal:** Render the saved contact header consistently in exported PDFs and public/shared resumes.

**Requirements:** FMT-02, REND-02, REND-03, REND-04

**Success criteria:**
1. Exported PDFs render the saved resume-owned header and preserve clickable contact links where applicable.
2. Public/shared resume views render the same saved header values as the authenticated resume experience.
3. Public/shared resume payloads source visible contact information from the saved resume header instead of live profile-derived data.
4. Supported templates render the v3.11 header fields consistently across PDF and public/shared outputs.

**Plans:**
1/1 plans complete
- [88-01-SUMMARY.md](./phases/88-pdf-and-public-resume-header-rendering/88-01-SUMMARY.md) - Add header fields to public API and wire to PDF/HTML templates - Complete

### Phase 89: Header Layout Hardening and Verification
**Goal:** Prove long contact values render cleanly and consistently across supported resume surfaces.

**Requirements:** FMT-03

**Success criteria:**
1. Long emails, URLs, and location values wrap without overlap or clipping in builder preview.
2. Long header values wrap without overlap or clipping in exported PDFs.
3. Long header values wrap without overlap or clipping in public/shared resume views.
4. Automated regression coverage exercises the same header fixtures across the supported render surfaces.

**Plans:**
1/1 plans
- [89-01-PLAN.md](./phases/89-header-layout-hardening-and-verification/89-01-PLAN.md) - Fix long contact value overflow in PDF and HTML templates

## Progress

| Phase | Milestone | Status |
|-------|-----------|--------|
| 1-74 | v1.0 - v3.6 | Complete |
| 75-77 | v3.7 Profile UX Refresh | Complete |
| 78 | v3.8 AI & Resume Enhancement | Complete |
| 79-81 | v3.9 Global AI Bullet Rewrites | Complete |
| 82-85 | v3.10 AI Feature Flag | Complete |
| 86 | v3.11 Resume Contact Header | Complete |
| 87 | v3.11 Resume Contact Header | Complete |
| 88 | v3.11 Resume Contact Header | Complete |
| 89 | v3.11 Resume Contact Header | In Progress |

---

## Next Up

**Phase 89: Header Layout Hardening and Verification** — fix long contact value overflow in PDF and HTML templates.

`$gsd-execute-phase 89`

<sub>`/clear` first -> fresh context window</sub>
