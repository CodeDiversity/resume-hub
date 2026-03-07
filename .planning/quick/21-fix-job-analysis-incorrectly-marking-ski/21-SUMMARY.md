---
phase: quick
plan: 21
subsystem: parser
tags: [bug-fix, skill-analysis, phrase-evidence]
dependency_graph:
  requires: []
  provides:
    - "Fixed phrase evidence fallback when taxonomy is missing"
  affects:
    - "Job analysis skill matching"
    - "Phrase-concept skills scoring"
tech_stack:
  added: []
  patterns:
    - "Fallback to phraseEvidence when both phrase (Skill-only) and taxonomy are present, but taxonomy is undefined"
key_files:
  created: []
  modified:
    - "server/src/parser/parser-engine.service.ts"
decisions: []
---

# Quick Task 21: Fix Job Analysis Incorrectly Marking Skills as Missing

## Summary

Fixed the bug where job analysis incorrectly marked phrase-concept skills (like "frontend development", "test automation") as "Phrase evidence gap" with 0.00 score when they exist in user's skill list but not in taxonomy.json.

## Problem

When a job requires "frontend development" (a phrase-concept skill from phraseLexicon):
1. User has "frontend development" in their skill list
2. `collectProfilePhraseEvidence` finds phrase evidence (but only from Skill source)
3. `hasNonSkillProvenance` is false (only Skill provenance)
4. Falls back to `taxonomyEvidence`, but "frontend development" is NOT in taxonomy.json
5. Result: `profileInfo` is undefined → "Phrase evidence gap" with 0.00 score

## Solution

Added a fallback to use phraseEvidence when taxonomy doesn't exist. The logic now:
1. If phraseEvidence has non-Skill provenance → use phraseEvidence (narrative)
2. Else if taxonomyEvidence exists → use taxonomyEvidence
3. **NEW**: Else use phraseEvidence anyway (handles skills in user's list but not in taxonomy)

## Changes Made

**File modified:** `server/src/parser/parser-engine.service.ts` (lines 373-389)

Added else clause to handle phrase-concept skills that exist in skill list but not in taxonomy:
```typescript
} else {
  // Use phrase evidence as fallback when taxonomy doesn't have it
  // This handles phrase-concept skills (e.g., "frontend development") that exist
  // in user's skill list but aren't in taxonomy.json
  profileInfo = { maxScore: phraseEvidence.maxScore, provenance: phraseEvidence.provenance };
}
```

## Verification

- npm run test:ci passed (383 client tests, 194 server tests)
- npm run lint:ci passed

## Commit

- `2c4f8a91`: fix(quick-21): fallback to phrase evidence when taxonomy missing for skill matching
