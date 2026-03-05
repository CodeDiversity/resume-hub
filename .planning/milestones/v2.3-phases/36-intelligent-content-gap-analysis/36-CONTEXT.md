# Phase 36 Context: Intelligent Content Gap Analysis

## Goal
Surface actionable suggestions from the user's Bullet Library and Skills to close keyword gaps identified in the Job Analysis, providing a prioritized checklist for resume tailoring.

## Decisions

### 1. Suggestion Logic & Matching
- **Library Integration**: The matching engine will now search the user's **entire Bullet Library** (including unlinked bullets) and **Skill Library** for missing JD keywords.
- **Suggestion Categories**:
  - `EXISTING_BULLET`: The keyword is missing from the profile but found in a library bullet.
  - `EXISTING_SKILL`: The keyword is missing from the profile but found in the skill list (handling proficiency logic).
  - `CONTENT_GAP`: The keyword is "Priority" in the JD but found nowhere in the user's library.
- **Precision**: Use the same canonical ID matching (Phase 34) and longest-match-first strategy.

### 2. Prioritized Checklist (Actionable Insights)
- **Grouping**: Actions are grouped by their impact on the match score:
  1. **Top Priority**: Missing technical keywords with existing library matches.
  2. **Content Gaps**: Missing technical keywords with NO library matches.
  3. **Secondary**: Missing Tools or Soft skills with existing matches.
- **Action Types**:
  - `Add to Resume`: Suggests adding a specific bullet to a work history section.
  - `Create Content`: Prompts the user to draft a new bullet for a specific keyword gap.
  - `Update Skills`: Prompts the user to add a missing skill to their profile.

### 3. UI & Interaction
- **Insights Panel**: A dedicated section below the **Match Comparison** in the `JobAnalysisView`.
- **Component**: Use a MUI `List` or `Accordion` for the checklist.
- **Information Density**: Show the keyword, why it's important (e.g., "Appears 3 times in JD"), and the suggested content snippet.
- **Workflow**: Clicking a suggestion "flags" it for the Resume Builder (stored in local state or a temporary "Tailoring Plan" object).

### 4. Data Scope
- **Server Updates**: 
  - `ParserService.analyzeJobDescription` signature remains similar but returns a new `suggestions` field in `KeywordAnalysis`.
  - `JobsService.analyzeJob` must now fetch `bullets` and `skills` alongside `workHistories`.
- **Match Score Consistency**: Ensure the "Match Score" calculated in Phase 35 remains consistent, but the "Missing" list now differentiates between "In Library" and "Nowhere."

## Code Context

### Relevant Files
- `server/src/parser/parser.service.ts`: Update `analyzeJobDescription` to generate suggestions.
- `server/src/parser/types.ts`: Add `Suggestion` and `ActionType` interfaces.
- `server/src/jobs/jobs.service.ts`: Update `analyzeJob` to fetch library data.
- `client/src/features/jobs/components/JobAnalysisView.tsx`: Implement the new Insights/Checklist UI.
- `client/src/features/jobs/components/MatchComparison.tsx`: Update to show "Suggestion Available" badges on missing keywords.

### Established Patterns
- **Taxonomy Matching**: Always use `canonicalId` for comparisons to handle aliases (e.g., "JS" and "Javascript").
- **MUI Icons**: Use `WarningAmbiguous`, `CheckCircle`, and `AddCircle` to indicate status in the checklist.
- **Service Layer**: Keep the suggestion logic in `ParserService` for testability.

## Deferred Ideas
- **Automated Drafting**: AI-assisted bullet drafting (Explicitly Out of Scope).
- **Direct Resume Insertion**: One-click adding to a *specific* resume (Phase 37).
