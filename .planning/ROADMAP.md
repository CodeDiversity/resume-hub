# Roadmap: Resume Hub

## Phases

- [x] **Phase 71: Foundation & Data** - Update database schema and backend APIs for template configuration. (completed 2026-03-10)
- [ ] **Phase 72: Template Library** - Build the registry and three core template components (Classic, Modern, Minimal).
- [x] **Phase 73: Selection & Preview UI** - Implement the visual template gallery and real-time styling controls. (completed 2026-03-11)
- [x] **Phase 74: Export & Public View Integration** - Finalize PDF generation and public sharing with selected styling. (completed 2026-03-11)

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 71. Foundation & Data | 1/1 | Complete    | 2026-03-10 |
| 72. Template Library | 2/3 | In Progress  | 2026-03-11 |
| 73. Selection & Preview UI | 3/3 | Complete    | 2026-03-11 |
| 74. Export & Public View Integration | 3/3 | Complete    | 2026-03-11 |

## Phase Details

### Phase 71: Foundation & Data
**Goal**: Update database schema and backend APIs for template configuration.
**Depends on**: Nothing
**Requirements**: TPL-01, TPL-02
**Success Criteria** (what must be TRUE):
  1. User's template selection, color, and font persist across sessions.
  2. Backend correctly saves and retrieves TPL data on Resume fetch/update.
**Plans**: TBD

### Phase 72: Template Library
**Goal**: Build the registry and three core template components (Classic, Modern, Minimal).
**Depends on**: Phase 71
**Requirements**: TPL-03, TPL-04, TPL-05, TPL-06, TPL-07
**Success Criteria** (what must be TRUE):
  1. System contains three distinct layouts (Classic, Modern, Minimal).
  2. All three layouts adapt to primary theme color.
  3. All three layouts render with user-selected font from the safe list.
**Plans**: 3 plans
- [x] 72-01-PLAN.md — Build Template Registry and three core resume templates (Classic, Modern, Minimal).
- [x] 72-02-PLAN.md — Add shared template helpers, styling prop flow, and template coverage hardening.
- [ ] 72-03-PLAN.md — Implement distinct visual designs for each template (gap closure).

### Phase 73: Selection & Preview UI
**Goal**: Implement the visual template gallery and real-time styling controls.
**Depends on**: Phase 72
**Requirements**: TPL-08, TPL-09, TPL-10, TPL-11
**Success Criteria** (what must be TRUE):
  1. User can select a template from a visual gallery.
  2. User can pick a color and font from dedicated UI controls.
  3. Resume preview reflects template/color/font changes in real-time.
**Plans**: 2 plans
- [ ] 73-01-PLAN.md — Establish styling state, persistence/export parity, and PDF font support for live preview.
- [ ] 73-02-PLAN.md — Build the template gallery, style controls, PDF-backed preview, and unsaved-change protections.

### Phase 74: Export & Public View Integration
**Goal**: Finalize PDF generation and public sharing with selected styling.
**Depends on**: Phase 72, Phase 73
**Requirements**: TPL-12, TPL-13
**Success Criteria** (what must be TRUE):
  1. PDF generated on download matches the template, color, and font chosen by the user.
  2. Public resume link displays the resume with the user's selected template and styles.
**Plans**: 3 plans - ALL COMPLETE
- [x] 74-01-PLAN.md — Add template-specific PDF generation with styling support.
- [x] 74-02-PLAN.md — Integrate styled HTML templates into PublicResumeView.
- [x] 74-03-PLAN.md — Font standardization, error behavior, and polish.
