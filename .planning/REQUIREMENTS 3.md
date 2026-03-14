# Requirements: Resume Hub

**Defined:** 2026-03-10
**Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## v1 Requirements

### Foundation & Data
- [x] **TPL-01**: User's selected template ID, theme color, and font family are persisted in the database per resume.
- [x] **TPL-02**: Backend APIs support saving and retrieving the template configuration (ID, color, font).

### Template Library
- [ ] **TPL-03**: System provides a "Classic" ATS-friendly single-column template.
- [ ] **TPL-04**: System provides a "Modern" template with distinct headings and layout.
- [ ] **TPL-05**: System provides a "Minimal" template focusing on whitespace and typography.
- [ ] **TPL-06**: All templates support applying a user-selected primary theme color.
- [ ] **TPL-07**: All templates support rendering in a user-selected font family from a curated safe list.

### Selection UI
- [ ] **TPL-08**: User can select a template style from a visual gallery in the Resume Builder.
- [ ] **TPL-09**: User can select a primary theme color via a color picker or preset swatches.
- [ ] **TPL-10**: User can select a font family via a dropdown of ATS-safe fonts.
- [x] **TPL-11**: User sees a live preview of their resume updating as they change templates/colors/fonts.

### Export & Viewing
- [ ] **TPL-12**: User can download a PDF of their resume formatted with the selected template, color, and font.
- [ ] **TPL-13**: Public resume view matches the layout and styling of the selected template.

## v2 Requirements

### Advanced Customization
- **TPL-14**: User can reorder sections (e.g., move Education above Experience).
- **TPL-15**: User can adjust margin and line-height spacing parameters.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Custom font uploads | Font licensing, complex PDF embedding, often breaks ATS parsers. |
| Drag-and-drop WYSIWYG | Breaks standard layout flow required by ATS; massive engineering overhead. |
| Multi-column graphics | High risk of ATS failure and poor responsiveness across different content lengths. |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| TPL-01 | Phase 71 | Complete |
| TPL-02 | Phase 71 | Complete |
| TPL-03 | Phase 72 | Pending |
| TPL-04 | Phase 72 | Pending |
| TPL-05 | Phase 72 | Pending |
| TPL-06 | Phase 72 | Pending |
| TPL-07 | Phase 72 | Pending |
| TPL-08 | Phase 73 | Pending |
| TPL-09 | Phase 73 | Pending |
| TPL-10 | Phase 73 | Pending |
| TPL-11 | Phase 73 | Complete |
| TPL-12 | Phase 74 | Pending |
| TPL-13 | Phase 74 | Pending |

**Coverage:**
- v1 requirements: 13 total
- Mapped to phases: 13
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-10*
*Last updated: 2026-03-10 after roadmap creation*
