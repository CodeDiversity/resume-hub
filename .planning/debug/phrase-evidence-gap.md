# Debug Session: phrase-evidence-gap

**Status:** IN_PROGRESS
**Started:** 2026-03-07
**Issue:** Phrase evidence gap for "frontend development" and "test automation" - skills showing 0% with "phrase-level requirement not found" even though they likely exist in resume.

## Symptoms

- Skills like "frontend development" and "test automation" showing 0% score
- Error message: "phrase-level requirement for [skill], but matching evidence was not found"
- Recent commits suggest changes to skill matching logic:
  - `859456a2` fix(quick-21): fallback to phrase evidence when taxonomy missing for skill matching
  - `6f7c4076` fix(quick-20): prefer narrative evidence over taxonomy for skill provenance

## Hypothesis

Recent changes to skill matching logic may have broken phrase evidence lookup. Need to investigate:
1. How phrase evidence is stored and retrieved
2. Whether the recent "prefer narrative" change inadvertently disabled phrase matching
3. How source terms like "frontend development" are matched against resume text

## Investigation Log

