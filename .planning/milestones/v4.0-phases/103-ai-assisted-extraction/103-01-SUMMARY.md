---
phase: 103-ai-assisted-extraction
plan: "01"
subsystem: ai-extraction
tags: [ai, job-extraction, ollama, quiet-fallback]
dependency_graph:
  requires:
    - JIMP-07
  provides:
    - server/src/ai/job-extraction.service.ts
    - server/src/ai/job-extraction.prompt.ts
  affects:
    - server/src/parser/parser.service.ts
    - server/src/parser/parser.controller.ts
tech_stack:
  added:
    - JobExtractionService with extractFields() method
    - buildJobExtractionPrompt() function
  patterns:
    - Quiet fallback pattern (no retry, throw on any AI failure)
    - Per-field confidence scoring (HIGH/MEDIUM/LOW)
    - Keywords always from deterministic extraction
key_files:
  created:
    - server/src/ai/job-extraction.service.ts
    - server/src/ai/job-extraction.prompt.ts
    - server/src/ai/__tests__/job-extraction.service.spec.ts
  modified:
    - server/src/ai/ai.module.ts
    - server/src/parser/parser.service.ts
    - server/src/parser/parser.controller.ts
    - server/src/parser/parser.module.ts
    - server/src/parser/dto/extract-job.dto.ts
decisions:
  - "AI extraction uses shorter timeout (15s) vs default (30s) for user-facing responsiveness"
  - "Quiet fallback: logs warning, uses deterministic extraction - no retry"
  - "Keywords always from deterministic path regardless of AI extraction"
metrics:
  duration: 8 minutes
  completed_date: "2026-03-18T13:45:31Z"
---

# Phase 103 Plan 01: AI-Assisted Extraction Summary

## Overview

Implemented AI-assisted extraction on the server side, extending the existing `/parser/extract-job` endpoint with optional AI support and quiet fallback to deterministic extraction.

## Implementation Details

### Task 1: Create AI extraction service and prompt

Created two new files:

1. **server/src/ai/job-extraction.prompt.ts** - Prompt builder for structured job field extraction
   - System prompt instructs AI to leave fields blank when unsure (no fabrication)
   - Returns JSON with per-field confidence (high/medium/low)

2. **server/src/ai/job-extraction.service.ts** - AI extraction service
   - `extractFields(text: string)` method returns structured fields with confidence
   - Uses shorter timeout (15s) for user-facing responsiveness
   - Throws on any failure (timeout, network, invalid JSON) for quiet fallback pattern
   - No retry - fail fast for quiet fallback

### Task 2: Extend parser endpoint with AI support

1. **Updated ExtractJobDtoSchema** - Added optional `useAi` boolean field

2. **Extended ParserService** with `extractJobFieldsWithAI()`:
   - When `useAi=true`, attempts AI extraction first
   - On any AI failure: logs warning, falls back quietly to deterministic
   - Keywords ALWAYS from deterministic path (not AI)

3. **Updated ParserController** - Accepts optional `?useAi=true` query param

4. **Added JobExtractionService to ParserModule** imports

## Verification

- [x] JobExtractionService exists with extractFields() method
- [x] Endpoint accepts optional useAi query param
- [x] AI extraction returns per-field confidence matching ExtractedField schema
- [x] Keywords come from deterministic path even with AI extraction
- [x] Any AI failure triggers quiet fallback to deterministic
- [x] No retry on AI failure
- [x] Tests pass (6/6 job extraction tests)

## Usage

```bash
# Deterministic extraction (default)
curl -X POST http://localhost:3001/parser/extract-job \
  -H "Content-Type: application/json" \
  -d '{"text": "Senior Software Engineer at Tech Corp in San Francisco, CA"}'

# AI-assisted extraction (requires AI_ENABLED=true)
curl -X POST "http://localhost:3001/parser/extract-job?useAi=true" \
  -H "Content-Type: application/json" \
  -d '{"text": "Senior Software Engineer at Tech Corp in San Francisco, CA"}'
```

## Deviation from Plan

None - plan executed exactly as written.

## Self-Check

- [x] JobExtractionService created with extractFields() method
- [x] Prompt file created at server/src/ai/job-extraction.prompt.ts
- [x] Tests pass for job extraction service
- [x] Build passes without errors
- [x] Commits created: fb16779d, 5a37d7ac

## Self-Check: PASSED
