# Context: Phase 39 - Skill Suggestion Logic

## Objective
Surface existing user skills as suggestions when they match Job Description (JD) keywords but aren't yet in the active resume.

## Success Criteria
1. `ParserService.generateSuggestions` includes `EXISTING_SKILL` suggestions.
2. Logic checks if a missing JD keyword exists in the user's `Skill` profile.
3. Suggestion provides "Add to Resume" action for the existing skill.
4. Verified via server unit tests in `parser.service.spec.ts`.

## Requirements
- **SUGGEST-02**: User sees existing skills from their library that match missing JD keywords.

## Dependencies
- Phase 38 (Hardening) is complete.
- `ParserService` is fully functional with extraction and basic suggestions.

## Current State
The backend identifies matched and missing keywords. `generateSuggestions` currently only handles `EXISTING_BULLET` and `CONTENT_GAP`. The logic to check the user's skill profile for missing keywords is missing.

## Risks/Considerations
- Matching should handle aliases/canonical IDs correctly.
- Performance: Profiling against the user's skill set should be efficient.
- UI: Redirection to the builder with `autoAdd` for skills is already wired in the frontend but needs the correct backend output.
