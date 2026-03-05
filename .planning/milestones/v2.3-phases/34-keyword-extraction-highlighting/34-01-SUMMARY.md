---
phase: 34-keyword-extraction-highlighting
plan: 01
subsystem: parser
tags: [backend, keywords, taxonomy, prisma]
dependency_graph:
  requires: []
  provides: [KEYWORD-EXTRACTION-CORE]
  affects: [JOBS-API]
tech_stack:
  added: []
  patterns: [Longest-match-first extraction, Alias mapping]
key_files:
  created:
    - server/src/parser/data/taxonomy.json
    - server/src/parser/types.ts
  modified:
    - server/prisma/schema.prisma
    - server/src/parser/parser.service.ts
    - server/src/parser/__tests__/parser.service.spec.ts
    - server/src/jobs/jobs.service.ts
    - server/src/jobs/dto/create-job.dto.ts
    - server/src/jobs/dto/update-job.dto.ts
    - client/src/services/jobs.ts
decisions:
  - Use a longest-match-first strategy to avoid partial matches (e.g., "React Native" vs "React").
  - Map aliases to canonical IDs within the taxonomy for consistent analysis.
  - Store keywords as a JSON field in the Job model for easy retrieval and UI highlighting.
metrics:
  duration: 45m
  completed_date: 2024-05-20
---

# Phase 34 Plan 01: Keyword Extraction Foundation Summary

Implemented the core infrastructure for keyword extraction from job descriptions, including a categorized taxonomy, a robust extraction algorithm with alias support, and database persistence.

## Accomplishments

### 1. Taxonomy and Schema
- Created a structured `taxonomy.json` with categories (`TECHNICAL`, `SOFT`, `TOOL`) and alias support.
- Updated the Prisma schema to include a `keywords` JSON field in the `Job` model.
- Created TypeScript interfaces for `KeywordMatch` to ensure type safety across the stack.

### 2. Robust Extraction Logic
- Refactored `ParserService.extractKeywords` to use a longest-match-first strategy.
- Implemented alias-to-canonical ID mapping (e.g., "JS" -> "JavaScript").
- Added support for special characters in keywords (e.g., "C++", ".NET").
- Verified logic with comprehensive unit tests covering overlapping terms, case-insensitivity, and alias mapping.

### 3. Workflow Integration
- Integrated keyword extraction into `JobsService.create` and `JobsService.update`.
- Keywords are now automatically extracted and persisted whenever a job description is provided or modified.
- Aligned DTOs and client-side interfaces to include the new `keywords` field.

## Verification Results

### Automated Tests
- **Parser Service Tests:** 31 tests passed, covering all extraction edge cases.
- **Jobs Service Tests:** Verified that keywords are correctly handled during job creation and updates.

### Manual Verification
- Verified `taxonomy.json` structure and content.
- Confirmed Prisma migration `add_keywords_to_job` was applied (schema shows `keywords Json?`).
- Checked `client/src/services/jobs.ts` for `KeywordMatch` interface and updated `Job` type.

## Deviations from Plan

None - plan executed exactly as written.

## Self-Check: PASSED
- [x] Taxonomy file exists and contains aliases.
- [x] Job model in schema has `keywords` field.
- [x] Parser tests pass with 100% success rate.
- [x] JobsService calls extraction logic.
- [x] Client types are updated.
