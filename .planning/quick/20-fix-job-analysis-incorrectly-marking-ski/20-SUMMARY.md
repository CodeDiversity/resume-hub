---
phase: quick
plan: 20
subsystem: parser
tags: [bug-fix, skill-analysis, provenance]
dependency_graph:
  requires: []
  provides:
    - "Fixed profileInfo logic to prefer narrative evidence"
  affects:
    - "Job analysis skill matching"
    - "EXISTING_SKILL suggestions"
tech_stack:
  added: []
  patterns:
    - "Prefer phraseEvidence with non-Skill provenance over taxonomyEvidence"
key_files:
  created: []
  modified:
    - "server/src/parser/parser-engine.service.ts"
decisions: []
---

# Quick Task 20: Fix Job Analysis Incorrectly Marking Skills

## Summary

Fixed the bug where job analysis incorrectly marked skills as "lacking narrative evidence" when they actually appeared in resume content (work history, projects).

## Problem

When a skill exists in both the user's skill list AND in narrative content (work history/projects), the analysis incorrectly showed "exists in your skill profile but lacks narrative evidence in resume content" because `taxonomyEvidence` (from skill list) took priority over `phraseEvidence` (from narrative content).

## Solution

Modified the `profileInfo` logic in `server/src/parser/parser-engine.service.ts` (lines 370-384) to:

1. Check if `phraseEvidence` exists
2. If it exists, check if it has non-Skill provenance (WorkHistory, Project, Education)
3. If it has non-Skill provenance, use the phraseEvidence (narrative)
4. Otherwise, fall back to taxonomyEvidence (skill list)

## Changes Made

**File modified:** `server/src/parser/parser-engine.service.ts`

- Added `hasNonSkillProvenance` check using `phraseEvidence.provenance.some(p => p.source !== 'Skill')`
- Reordered logic to prefer narrative evidence when available
- Skills in both skill list and narrative content now correctly show narrative provenance

## Verification

- npm run test:ci passed (383 client tests, 194 server tests)
- npm run lint:ci passed

## Commit

- `6f7c4076`: fix(quick-20): prefer narrative evidence over taxonomy for skill provenance
