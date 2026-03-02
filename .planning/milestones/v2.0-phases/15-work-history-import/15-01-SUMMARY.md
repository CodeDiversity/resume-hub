---
phase: 15-work-history-import
plan: 01
subsystem: work-history
tags: [import, parser, resume, linkedin]
dependency_graph:
  requires:
    - Phase 14 - Work History UI
    - WORK-06
    - WORK-07
  provides:
    - WorkHistoryParser class
    - POST /work-history/parse endpoint
    - POST /work-history/import endpoint
    - ImportDialog UI component
  affects:
    - WorkHistoryPage.tsx (adds Import button)
    - workHistory.ts service (adds parse/import functions)
tech_stack:
  added:
    - server: work-history.parser.ts (regex-based parser)
    - server: parse-work-history.dto.ts (DTO)
    - client: ImportDialog.tsx (MUI Dialog with tabs)
    - client: parseWorkHistory/importWorkHistory API functions
  patterns:
    - Regex pattern matching for date/title/company extraction
    - Confidence scoring for parsed entries
    - Date overlap detection for import validation
key_files:
  created:
    - server/src/work-history/parsers/work-history.parser.ts
    - server/src/work-history/dto/parse-work-history.dto.ts
    - client/src/features/work-history/components/ImportDialog.tsx
  modified:
    - server/src/work-history/work-history.controller.ts
    - server/src/work-history/work-history.service.ts
    - client/src/services/workHistory.ts
    - client/src/features/work-history/WorkHistoryPage.tsx
decisions:
  - Regex-based parsing chosen over ML approach for simplicity and reliability
  - Confidence scoring helps users identify reliably parsed entries
  - Overlap detection uses same logic as create endpoint for consistency
metrics:
  duration: ~15 minutes
  completed: 2026-02-27
---

# Phase 15 Plan 01: Work History Import Summary

Implemented work history import functionality allowing users to import work history entries by pasting resume text or LinkedIn content.

## What Was Built

- **WorkHistoryParser**: Regex-based parser that extracts work history entries from text
  - Supports multiple date formats (Jan 2020 - Dec 2023, 2020 - 2023, 01/2020 - 12/2023)
  - Extracts title/company using multiple patterns (Title at Company, Company - Title)
  - Calculates confidence scores for each parsed entry
  - Returns entries sorted by confidence (highest first)

- **Parse Endpoint**: POST /work-history/parse
  - Accepts { text: string }
  - Returns { entries: ParsedWorkHistoryEntry[] }

- **Import Endpoint**: POST /work-history/import
  - Accepts { entries: CreateWorkHistoryDto[] }
  - Validates date overlap with existing entries
  - Creates valid entries, skips overlaps with reason
  - Returns { imported: WorkHistory[], skipped: { entry, reason }[] }

- **ImportDialog Component**: MUI Dialog with:
  - Two tabs: "Paste Resume Text" and "LinkedIn"
  - Multiline text field for pasting content
  - Parse button to extract entries
  - Card display for each parsed entry showing title, company, dates, location, confidence %
  - Import button to save valid entries
  - Success message with imported/skipped count

## Deviation: None

Plan executed as written. No auto-fixes or deviations were required.

## Files Changed

| File | Change |
|------|--------|
| server/src/work-history/parsers/work-history.parser.ts | Created |
| server/src/work-history/dto/parse-work-history.dto.ts | Created |
| server/src/work-history/work-history.controller.ts | Added parse/import endpoints |
| server/src/work-history/work-history.service.ts | Added importWorkHistory method |
| client/src/services/workHistory.ts | Added parse/import functions |
| client/src/features/work-history/components/ImportDialog.tsx | Created |
| client/src/features/work-history/WorkHistoryPage.tsx | Added Import button |

## Self-Check

- [x] WorkHistoryParser compiles and exports parse() method
- [x] ParseWorkHistoryDto created
- [x] POST /work-history/parse endpoint implemented
- [x] POST /work-history/import endpoint implemented
- [x] ImportDialog component created with tabs
- [x] Import button appears on Work History page
- [x] All commits verified

## Verification

The implementation meets all success criteria:

1. User can click "Import" button on Work History page
2. User can paste resume text or LinkedIn content
3. User can click "Parse" to extract work history entries
4. User can review parsed entries with company, title, dates, location, confidence
5. User can click "Import" to save valid entries
6. User sees success message with imported/skipped count
