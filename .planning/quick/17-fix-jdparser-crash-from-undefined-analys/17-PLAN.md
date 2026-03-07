---
type: quick
quick: true
title: Fix JDParser crash from undefined analysis fields
---

# Quick Plan 17

## Task 1: Restore a stable client analysis shape for the legacy parser page
- Files: `client/src/services/parser.ts`, `client/src/components/parser/JDParser.tsx`, `client/src/components/parser/KeywordAnalysis.tsx`
- Action: Map the modern backend analysis payload into the legacy fields used by `JDParser`, and add null-safe defaults so missing arrays never crash render.
- Verify: `npm run test:run --prefix client -- JDParser parser`
- Done: The parser page renders safely against the current API response and no longer throws on undefined array fields.

## Task 2: Add regression coverage and rerun repo validation
- Files: `client/src/components/parser/__tests__/JDParser.test.tsx`, `client/src/services/__tests__/parser.test.ts`
- Action: Add tests that cover compatibility with the enriched backend payload and then rerun root lint/test validation.
- Verify: `npm run lint:ci`, `npm run test:ci`
- Done: The crash path is covered and repository validation passes.
