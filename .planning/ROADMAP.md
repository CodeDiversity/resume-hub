# Roadmap: Resume Hub

## Milestones

- 🔄 **v4.3: Template Variety** — Phases 115-118 (in progress)
- ✅ **v4.2: Template Experience** — Phases 110-114 (shipped 2026-03-20)
- ✅ **v4.1: Legal Pages + Password Reset** — Phases 106, 107-109, 01-pm-feature-95 (shipped 2026-03-19)
- ✅ **v4.0: One-Paste Job Import** — Phases 102-105 (shipped 2026-03-18)
- ✅ **v3.14: E2E Testing** — Phases 99-101 (shipped 2026-03-17)
- ✅ **v3.13: Header Auto-Population** — Phase 98 (shipped 2026-03-16)
- ✅ **v3.12: Form Validation** — Phase 97 (shipped 2026-03-16)
- ✅ **v3.11: Resume Contact Header** — Phase 96 (shipped 2026-03-16)
- ✅ **v3.10: AI Feature Flag** — Phase 95 (shipped 2026-03-15)

---

<details>
<summary>✅ v4.2: Template Experience (Phases 110-114) — SHIPPED 2026-03-20</summary>

- [x] Phase 110: Modern Template Refinement (1/1 plan) — completed 2026-03-19
- [x] Phase 111: Visual Template Picker (1/1 plan) — completed 2026-03-19
- [x] Phase 112: Template Customization (1/1 plan) — completed 2026-03-20
- [x] Phase 113: BuildResumeWorkFlow Refactor (4/4 plans) — completed 2026-03-20
- [x] Phase 114: ESLint Sensible Rules (1/1 plan) — completed 2026-03-20

</details>

---

<details>
<summary>🔄 v4.3: Template Variety (Phases 115-118) — IN PROGRESS</summary>

- [x] Phase 115: Two-Column Template — TPL-14, TPL-15, TPL-16 (4 plans)
- [x] Phase 116: Executive Template — TPL-17, TPL-18, TPL-19 (3 plans)
- [x] Phase 117: Bold Template — TPL-20, TPL-21, TPL-22 (3 plans)
- [x] Phase 118: Integration — TPL-24, TPL-25, TPL-26 (2 plans)
- [ ] Phase 119: Gap Closure — TPL-17, TPL-18, TPL-19, TPL-23 (1/1 plan)
- [ ] Phase 119.1: Fix TemplateGallery Test (1/1 plan)

### Phase 115 — Two-Column Template

**Requirements:** TPL-14, TPL-15, TPL-16
**Goal:** Implement Two-Column PDF and HTML templates with ATS-friendly layout (left sidebar, right main column).

| # | Plan | Verifier |
|---|------|----------|
| 115-01 | Two-Column PDF template with left sidebar (name, contact, skills) and right main column (experience, education) | PDF renders correctly, sidebar/main layout visible |
| 115-02 | Two-Column HTML template matching PDF layout | HTML preview matches PDF output exactly |
| 115-03 | Two-Column ATS validation | CSS flexbox layout, logical reading order, no HTML tables for structure |
| 115-04 | Register Two-Column templates in template system | Templates wired to templateRegistry, htmlTemplateRegistry, and TemplateId type |

**Success Criteria:**
1. User can select Two-Column template from visual picker and see HTML preview thumbnail
2. User can generate a PDF resume using Two-Column template and download it
3. User can see HTML resume preview in browser that matches PDF output
4. Two-Column template passes ATS scan (flexbox, logical order, no table structure)
5. User can customize Two-Column template with any of the 8 font families

### Phase 116 — Executive Template

**Requirements:** TPL-17, TPL-18, TPL-19
**Goal:** Implement Executive PDF and HTML templates with traditional formal styling.

| # | Plan | Verifier |
|---|------|----------|
| 116-01 | Executive PDF template with traditional formal layout and conservative styling | PDF renders with professional serif/sans-serif feel |
| 116-02 | Executive HTML template matching PDF layout | HTML preview matches PDF output exactly |
| 116-03 | Executive ATS validation | Template uses ATS-friendly structure |

**Success Criteria:**
1. User can select Executive template from visual picker and see HTML preview thumbnail
2. User can generate a PDF resume using Executive template and download it
3. User can see HTML resume preview in browser that matches PDF output
4. Executive template passes ATS scan (logical reading order, no table structure)
5. User can customize Executive template with any of the 8 font families

### Phase 117 — Bold Template

**Requirements:** TPL-20, TPL-21, TPL-22
**Goal:** Implement Bold PDF and HTML templates with strong colored left accent bar and high-contrast headers.

| # | Plan | Verifier |
|---|------|----------|
| 117-01 | Bold PDF template with strong colored left accent bar and high-contrast name/headers | PDF renders with visible accent bar and bold typography |
| 117-02 | Bold HTML template matching PDF layout | HTML preview matches PDF output exactly |
| 117-03 | Bold ATS validation | Template uses ATS-friendly structure |

**Success Criteria:**
1. User can select Bold template from visual picker and see HTML preview thumbnail
2. User can generate a PDF resume using Bold template and download it
3. User can see HTML resume preview in browser that matches PDF output
4. Bold template passes ATS scan (logical reading order, no table structure)
5. User can customize Bold template with any of the 8 font families and theme colors

### Phase 118 — Integration

**Requirements:** TPL-23, TPL-24, TPL-25, TPL-26
**Goal:** Register all new templates in registries, picker, and ensure full customization support.

| # | Plan | Verifier |
|---|------|----------|
| 118-01 | Update ALLOWED_TEMPLATE_IDS with executive/bold, add templates to TemplateGallery, update TemplatePreview | TPL-24, TPL-25: All 6 templates in picker, all 6 IDs valid |
| 118-02 | Add Arial to FONT_OPTIONS, create integration tests | TPL-26: All 8 fonts available in ResumeStyleControls |

**Success Criteria:**
1. All 3 new template IDs appear in templateRegistry.ts, templateDefinitions, and htmlTemplateRegistry (TPL-23 - ALREADY DONE)
2. All 3 new template IDs are present in ALLOWED_TEMPLATE_IDS (TPL-24)
3. All 3 new templates appear in visual template picker with preview thumbnails (TPL-25)
4. User can apply theme color customization to all 3 new templates
5. User can apply all 8 font families to all 3 new templates (TPL-26)
6. Resume builder workflow completes end-to-end for all 3 new templates (select, customize, preview, download PDF)

### Phase 119 — Gap Closure: Verify Phase 116

**Requirements:** TPL-17, TPL-18, TPL-19, TPL-23
**Goal:** Create VERIFICATION.md for Phase 116 (Executive template) to formally satisfy TPL-17, TPL-18, TPL-19. Also verify TPL-23 (all 3 templates registered).
**Gap Closure:** Closes gaps from v4.3 audit

Plans:
- [x] 119-01-PLAN.md — Create 116-VERIFICATION.md to formally verify TPL-17, TPL-18, TPL-19, TPL-23

### Phase 119.1 — Fix TemplateGallery Test

**Goal:** Update TemplateGallery.test.tsx to expect 6 cards instead of 4 (post phase-118 integration).
**Gap Closure:** Closes pre-existing test failure

Plans:
- [ ] 119.1-01-PLAN.md — Update TemplateGallery.test.tsx to expect 6 templates

</details>

---

## Coverage

| Requirement | Phase | Status |
|-------------|-------|--------|
| TPL-01 | Phase 110 | Complete |
| TPL-02 | Phase 111 | Complete |
| TPL-03 | Phase 112 | Complete |
| TPL-04 | Phase 112 | Complete |
| TPL-05 | Phase 112 | Complete |
| TPL-14 | Phase 115 | Complete |
| TPL-15 | Phase 115 | Complete |
| TPL-16 | Phase 115 | Complete |
| TPL-17 | Phase 116 | Pending |
| TPL-18 | Phase 116 | Pending |
| TPL-19 | Phase 116 | Pending |
| TPL-20 | Phase 117 | Pending |
| TPL-21 | Phase 117 | Pending |
| TPL-22 | Phase 117 | Pending |
| TPL-23 | Phase 118 | Pending |
| TPL-24 | Phase 118 | Pending |
| TPL-25 | Phase 118 | Pending |
| TPL-26 | Phase 118 | Pending |

**Coverage:** 17/17 requirements mapped (8 complete + 9 pending)

### Phase 1: Two-Column Template

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 0
**Plans:** 0 plans

Plans:
- [ ] TBD (run /gsd:plan-phase 1 to break down)

---

*Archived milestones in .planning/milestones/*
