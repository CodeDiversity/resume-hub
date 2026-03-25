---
phase: 124-personalization-engine
plan: "01"
type: execute
wave: 1
subsystem: coverLetters
tags: [cover-letter, personalization, placeholder-substitution, PER-01, PER-02, PER-03]
dependency_graph:
  requires: []
  provides:
    - id: PER-01
      description: "{{company}} placeholder substitution"
    - id: PER-02
      description: "{{jobTitle}} placeholder substitution"
    - id: PER-03
      description: "{{hiringManager}} placeholder with 'Hiring Manager' fallback"
  affects:
    - Phase 125 (Preview) - consumes substitutePlaceholders utility
    - Phase 126 (PDF) - consumes substitutePlaceholders utility
tech_stack:
  added:
    - TypeScript interface PersonalizationValues
    - Pure utility function substitutePlaceholders with regex replacement
    - Prisma field hiringManager String? on Application model
  patterns:
    - Immutable utility function (no mutation of inputs)
    - TDD with 15 unit tests covering all requirements and edge cases
    - Fallback rules per D-03: company/jobTitle blank -> raw placeholder, hiringManager blank -> "Hiring Manager"
key_files:
  created:
    - client/src/features/coverLetters/types/personalization.d.ts
    - client/src/features/coverLetters/utils/substitutePlaceholders.ts
    - client/src/features/coverLetters/utils/__tests__/substitutePlaceholders.test.ts
  modified:
    - server/prisma/schema.prisma (hiringManager field)
    - server/src/applications/dto/create-application.dto.ts
    - server/src/applications/dto/update-application.dto.ts
    - client/src/services/applications.ts (Application, CreateApplicationDto, UpdateApplicationDto)
decisions:
  - "[D-04] hiringManager field on Application model (not Job) - Application-level because same job could have different contacts per application"
  - "[D-05] PersonalizationValues object: {company, jobTitle, hiringManager} - caller extracts from Application->Job relation"
  - "[D-06] Substitution applies to all content blocks: salutation, opening, body[], closing, signature"
  - "[D-07] Job.title maps to jobTitle in PersonalizationValues - calling code handles the mapping"
  - "[D-08] hiringManager is optional string field (nullable) - user may not know the hiring manager"
metrics:
  duration_minutes: ~2
  tasks_completed: 3
  files_created: 3
  files_modified: 4
  tests_passed: 15
  requirements_verified: 3
completed_date: "2026-03-22"
---

# Phase 124 Plan 01: Personalization Engine - Summary

## One-liner

Client-side placeholder substitution utility for cover letter templates: replaces {{company}}, {{jobTitle}}, and {{hiringManager}} with application-specific values, with graceful fallback handling.

## What Was Built

Implemented the personalization engine for cover letter templates (Phase 124), providing dynamic variable substitution that enables reusable cover letter templates to adapt per job application.

### Components Delivered

**1. PersonalizationValues Type** (`client/src/features/coverLetters/types/personalization.d.ts`)
- Input interface for substitutePlaceholders utility
- Fields: company, jobTitle, hiringManager (all strings)

**2. substitutePlaceholders Utility** (`client/src/features/coverLetters/utils/substitutePlaceholders.ts`)
- Pure function: `substitutePlaceholders(content: CoverLetterContent, values: PersonalizationValues): CoverLetterContent`
- Regex-based replacement using double-brace syntax {{placeholder}}
- Handles all 5 content blocks: salutation, opening, body[], closing, signature
- Immutable: original objects not mutated

**3. Unit Tests** (`client/src/features/coverLetters/utils/__tests__/substitutePlaceholders.test.ts`)
- 15 tests covering PER-01, PER-02, PER-03 and immutability
- Test coverage includes edge cases: blank values, missing keys, whitespace-only strings

**4. hiringManager Field on Application**
- Prisma schema: `hiringManager String?` (optional, nullable)
- Server DTOs: CreateApplicationDto, UpdateApplicationDto
- Client types: Application, CreateApplicationDto, UpdateApplicationDto

### Fallback Rules (Per D-03)

| Field | Blank/Missing | Output |
|-------|--------------|--------|
| company | leave raw | `{{company}}` |
| jobTitle | leave raw | `{{jobTitle}}` |
| hiringManager | substitute | `Hiring Manager` |

## Commits

| # | Hash | Message | Files |
|---|------|---------|-------|
| 1 | cac84419 | feat(124-01): add PersonalizationValues type for placeholder substitution | 1 created |
| 2 | b33e2a6d | feat(124-01): implement substitutePlaceholders utility with full test coverage | 2 created |
| 3 | 02b64f0b | feat(124-01): add hiringManager field to Application model and DTOs | 4 modified |

## Requirements Verified

| ID | Requirement | Status |
|----|-------------|--------|
| PER-01 | {{company}} placeholder substitutes with values.company; blank leaves raw {{company}} | PASS |
| PER-02 | {{jobTitle}} placeholder substitutes with values.jobTitle; blank leaves raw {{jobTitle}} | PASS |
| PER-03 | {{hiringManager}} placeholder substitutes with values.hiringManager; blank falls back to "Hiring Manager" | PASS |

## Success Criteria Checklist

- [x] substitutePlaceholders({{company}}) replaces with values.company; blank company leaves {{company}} in output
- [x] substitutePlaceholders({{jobTitle}}) replaces with values.jobTitle; blank jobTitle leaves {{jobTitle}} in output
- [x] substitutePlaceholders({{hiringManager}}) replaces with values.hiringManager; blank hiringManager substitutes "Hiring Manager"
- [x] All CoverLetterContent blocks (salutation, opening, body[], closing, signature) are substituted
- [x] Original content object is not mutated
- [x] Application model has hiringManager String? field in Prisma schema
- [x] CreateApplicationDto and UpdateApplicationDto include optional hiringManager field
- [x] Client-side Application type includes optional hiringManager field
- [x] All 15 unit tests pass

## Deviations from Plan

None - plan executed exactly as written.

## Known Stubs

None - all functionality is fully implemented with test coverage.

## Downstream Integration Points

- **Phase 125 (Preview)**: Will consume `substitutePlaceholders(coverLetterContent, getPersonalizationValues(application))` to render personalized preview
- **Phase 126 (PDF)**: Will use same utility for PDF generation with substituted content
