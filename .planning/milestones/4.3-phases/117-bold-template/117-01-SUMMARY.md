---
phase: '117'
plan: '117-01'
subsystem: resume-templates
tags:
  - template
  - pdf
  - bold
  - react-pdf
  - TPL-20
dependency_graph:
  requires: []
  provides:
    - client/src/features/resumes/components/resume-pdf/templates/BoldTemplate.tsx
  affects:
    - templateRegistry
    - templateDefinitions
tech_stack:
  added:
    - react-pdf
    - BoldTemplate.tsx
  patterns:
    - Single-column layout with left accent bar
    - Bold section headers with left accent bars
key_files:
  created:
    - client/src/features/resumes/components/resume-pdf/templates/BoldTemplate.tsx
decisions:
  - |
    Bold template uses 12px full-height left accent bar (themeColor) via
    absolute positioning - distinct from Executive (centered) and Two-Column
    (30/70 split sidebar).
  - |
    Bold section headers use custom BoldSectionHeader component with 14px font,
    uppercase, letterSpacing 0.1, 4px left accent bar, and #e5e7eb bottom border.
  - |
    Bold template uses single-column layout with left-aligned header (name 28px
    bold, title 14px themeColor, contact 10px pipe-separated).
metrics:
  duration: ~
  completed: '2026-03-21'
---

# Phase 117 Plan 117-01 Summary: Bold PDF Template

## One-Liner

Bold PDF template with 12px left accent bar, high-contrast 28px bold name, and single-column layout implementing TPL-20.

## What Was Built

Created `BoldTemplate.tsx` - a react-pdf resume template with a distinctive bold design:

### Visual Design
- **12px full-height left accent bar** (themeColor, absolute positioned)
- **28px bold name** (#111827, fontWeight 700, lineHeight 1.1)
- **14px title** (themeColor, left-aligned)
- **10px contact info** (#6b7280, pipe-separated, left-aligned row)
- **Bold section headers**: 14px, uppercase, letterSpacing 0.1, 4px left accent bar, #e5e7eb bottom border

### Layout
- Single-column layout (NOT two-column, NOT centered-header executive)
- Left-aligned header with accent bar running full page height
- Section content to the right of accent bar

### Technical Details
- Template ID: `bold`
- Default themeColor: `#2563eb`
- Default fontFamily: `Roboto`
- Uses `resolveTemplateHeader()` for name/title/contact resolution
- Uses `WORK_HISTORY_TITLE` for experience section
- Section components: ExperienceSection, ProjectsSection, EducationSection, SkillsSection, TrainingSection, BulletSection
- Modern section variant with themed bullets

## Commits

- `03c97fd6` - feat(117): add Bold PDF template with left accent bar design (TPL-20)

## Verification

| Check | Result |
|-------|--------|
| `export const BoldTemplate` found | PASS |
| `position: 'absolute'` for accent bar | PASS |
| `width: 12` accent bar | PASS |
| `backgroundColor: themeColor` accent bar | PASS |
| `fontSize: 28` name | PASS |
| `fontWeight: 700` name | PASS |
| `WORK_HISTORY_TITLE` used | PASS |
| `resolveTemplateHeader` used | PASS |
| `Page size="A4"` | PASS |
| `themeColor` throughout | PASS |
| `fontFamily` throughout | PASS |
| `uppercase` section headers | PASS |
| `letterSpacing: 0.1` | PASS |
| `flexDirection: 'row'` contact/section | PASS |
| TypeScript compilation | PASS |

## Deviations from Plan

None - plan executed exactly as written.

## Context for Next Plans

- Bold HTML template (117-02) should mirror this PDF layout exactly
- Bold ATS validation (117-03) will verify flexbox layout, logical reading order
- Template registration will add `bold` to templateRegistry, templateDefinitions, and htmlTemplateRegistry in Phase 118

## Known Stubs

None.

## Self-Check: PASSED

- [x] BoldTemplate.tsx exists at correct path
- [x] BoldTemplate exported
- [x] Commit 03c97fd6 verified
- [x] All acceptance criteria met
