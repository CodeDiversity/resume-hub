# Requirements: Resume Hub

**Defined:** 2026-03-19
**Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Templates

- [x] **TPL-01**: Modern template visual design improved — better typography, spacing, and hierarchy (user flagged as "not very nice looking")
- [x] **TPL-02**: Visual template picker shows actual template preview thumbnails when creating a new resume (not abstract colored boxes)
- [ ] **TPL-03**: User can select font family for resume from preset options (e.g., Roboto, Georgia, Arial)
- [ ] **TPL-04**: User can reorder resume sections via drag-and-drop in the builder
- [ ] **TPL-05**: Template selection and customization persists across resume sessions

### Template Refinement Details (TPL-01)

The Modern template needs refinement in:
- Header card design (current "Resume Snapshot" label feels dated)
- Contact pill styling (inconsistent appearance)
- Typography hierarchy (sizing, weight, spacing)
- Section spacing and visual rhythm
- Overall modern aesthetic cohesion

### Template Picker Details (TPL-02)

The TemplateGallery currently shows abstract thumbnails (colored boxes with lines). Instead:
- Render actual template preview with sample data
- Show meaningful preview of the layout and typography
- Keep picker lightweight (lazy load previews)
- Maintain responsive behavior on mobile

### Template Customization Details (TPL-03, TPL-04)

Font options should include at minimum:
- Roboto (current default)
- Georgia (classic serif)
- Arial (clean sans-serif)

Section order customization:
- Drag-and-drop in Organize step
- Persist to resume styling config
- Apply to both PDF and HTML renders

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Bullets

- **BULLET-01**: User can tag bullets with labels for organization
- **BULLET-02**: User can search/filter bullet library
- **BULLET-03**: User can bulk-select bullets for editing or deletion

### Public Resume

- **PUB-01**: Custom URL slug for public resumes (e.g., /r/johndoe)
- **PUB-02**: View count analytics for public resumes
- **PUB-03**: Customizable public resume (select which sections to include)

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Custom template creation | Too complex, allow template selection + customization instead |
| Multi-column resume layouts | PDF rendering complexity, stick to single-column |
| Template color picker | Keep to preset theme colors for simplicity |
| AI-powered layout suggestions | Overkill for v1 of template customization |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| TPL-01 | Phase 110 | Complete |
| TPL-02 | Phase 111 | Complete |
| TPL-03 | Phase 112 | Pending |
| TPL-04 | Phase 112 | Pending |
| TPL-05 | Phase 112 | Pending |

**Coverage:**
- v1 requirements: 5 total
- Mapped to phases: 3
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-19*
*Last updated: 2026-03-19 after v4.2 milestone kickoff*
