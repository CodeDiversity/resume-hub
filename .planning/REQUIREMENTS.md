# Requirements: Resume Hub

**Defined:** 2026-03-20
**Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## v4.3 Requirements

Requirements for adding 3 new template layouts. Each template requires both PDF and HTML renderer.

### Template: Two-Column

- [x] **TPL-14**: Two-Column PDF template — left sidebar (name, contact, skills), right main column (experience, education, etc.)
- [x] **TPL-15**: Two-Column HTML template — same layout as PDF, consistent rendering in browser preview
- [x] **TPL-16**: Two-Column template is ATS-friendly (CSS flexbox layout, logical reading order, no HTML tables for structure)

### Template: Executive

- [x] **TPL-17**: Executive PDF template — traditional formal layout, conservative styling, serif or professional sans-serif feel
- [x] **TPL-18**: Executive HTML template — same layout as PDF, consistent rendering in browser preview
- [x] **TPL-19**: Executive template is ATS-friendly

### Template: Bold

- [x] **TPL-20**: Bold PDF template — strong colored left accent bar, high-contrast name/headers, modern typographic punch
- [x] **TPL-21**: Bold HTML template — same layout as PDF, consistent rendering in browser preview
- [x] **TPL-22**: Bold template is ATS-friendly

### Integration

- [x] **TPL-23**: All 3 new templates registered in templateRegistry.ts (templateRegistry, templateDefinitions, htmlTemplateRegistry)
- [x] **TPL-24**: All 3 new template IDs added to ALLOWED_TEMPLATE_IDS in shared/src/resume-template-config.ts
- [x] **TPL-25**: All 3 new templates appear in visual template picker with preview thumbnails
- [x] **TPL-26**: All 3 new templates support theme color customization and all 8 font families

## v4.2 Requirements (Shipped)

### Template Experience

- ✓ TPL-01: Modern template visual design improved — clean typography header, accent underlines — v4.2
- ✓ TPL-02: Visual template picker shows actual template preview thumbnails — v4.2
- ✓ TPL-03: Font family selection from 7 options — v4.2
- ✓ TPL-04: Section reordering via Up/Down buttons — v4.2
- ✓ TPL-05: Template customization persists via auto-save — v4.2
- ✓ LINT-01: ESLint configured with sensible warn-level rules for client/ — v4.2

### Template Library (v3.6+)

- ✓ TPL-06 through TPL-13: Classic, Modern, Minimal template renderers — v3.6

## Out of Scope

| Feature | Reason |
|---------|--------|
| Template-specific section variants | All templates use existing section renderers (ExperienceSection, SkillsSection, etc.) |
| Custom template layouts per section | Keep consistent section rendering across templates for maintainability |
| More than 3 new templates | Scope limited to 3 for manageable milestone |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| TPL-14 | Phase 115 | Complete |
| TPL-15 | Phase 115 | Complete |
| TPL-16 | Phase 115 | Complete |
| TPL-17 | Phase 119 | Complete |
| TPL-18 | Phase 119 | Complete |
| TPL-19 | Phase 119 | Complete |
| TPL-20 | Phase 117 | Complete |
| TPL-21 | Phase 117 | Complete |
| TPL-22 | Phase 117 | Complete |
| TPL-23 | Phase 119 | Complete |
| TPL-24 | Phase 118 | Complete |
| TPL-25 | Phase 118 | Complete |
| TPL-26 | Phase 118 | Complete |

**Coverage:**
- v4.3 requirements: 13 total
- Mapped to phases: 13
- Unmapped: 0 ✓
- Gap closure: Phase 119 (TPL-17, 18, 19, 23), Phase 119.1 (test fix)

---
*Requirements defined: 2026-03-20*
*Last updated: 2026-03-21 — v4.3 gap closure phases added (119, 119.1)*
