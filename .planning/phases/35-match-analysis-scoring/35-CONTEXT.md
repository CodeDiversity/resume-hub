# Phase 35 Context: Match Analysis & Scoring

## Goal
Implement a weighted scoring system and comparison view that allows users to understand their match quality against a Job Description (JD) using their existing profile content (Work History, Skills, Projects, etc.).

## Decisions

### 1. Weighted Scoring Strategy
- **Weights**: Matches are weighted by their source section:
  - **Work History**: 1.0 (Highest signal)
  - **Projects**: 0.8 (Strong application)
  - **Skills**: 0.5 (Self-claimed)
  - **Education/Training**: 0.3 (Foundational)
- **Proficiency/Strength**: Factor in user-defined proficiency for Skill matches:
  - `EXPERT`: 1.0, `ADVANCED`: 0.8, `INTERMEDIATE`: 0.6, `BEGINNER`: 0.4.
- **Frequency**: Binary matching per keyword (once matched, it's counted at the highest available weight). No recency decay for now.
- **Normalization**: Use canonical IDs from Phase 34 taxonomy (e.g., "JS" -> "javascript") for all matching.

### 2. Analysis Visualization & Layout
- **Match Overview**: A large **Circular Gauge** at the top showing the overall match percentage.
- **Comparison View**: A **side-by-side layout**:
  - **Left Column (Matched)**: List of keywords found in the user's profile, grouped by category (Technical, Soft, Tools).
  - **Right Column (Missing)**: List of keywords from the JD not found in the user's profile.
- **Provenance**: Hovering over a matched keyword shows where it was found (e.g., "Found in: Work History @ Acme Corp").
- **Density**: Use a dense list/chip layout to allow quick scanning of all extracted keywords.

### 3. Thresholds & Feedback
- **Color Coding**:
  - `GREEN` (80%+) : "Excellent Match"
  - `YELLOW` (50-79%) : "Good Match"
  - `RED` (<50%) : "Poor Match"
- **Feedback**: Provide a one-sentence summary (e.g., "Strong technical match, but missing key tool experience").
- **Critical Gaps**: Highlight "Priority" keywords if they appear multiple times in the JD or are identified as "Must-have" in the future (for now, based on frequency).
- **Targeting**: Suggest a **Target Match Score of 85%** to encourage users to add relevant bullets or skills.

### 4. Matching Scope
- **Sources**: Match JD keywords against:
  - `WorkHistory`: Bullet text and description.
  - `Skills`: Skill names and categories.
  - `Projects`: Project descriptions and highlights.
  - `Education`/`Training`: Names and descriptions.
- **Tags**: Include matches found in `BulletTag` and `Skill` names.
- **Persistence**: Score is calculated on-the-fly or cached on the server; no manual "Mark as Matched" overrides in this phase.

## Code Context

### Relevant Files
- `server/src/parser/parser.service.ts`: Update `analyzeJobDescription` to implement the new weighted logic.
- `server/src/jobs/jobs.controller.ts`: Add `GET /jobs/:id/analysis` endpoint.
- `client/src/features/jobs/components/JobAnalysisView.tsx`: Expand with Gauge, Comparison lists, and Provenance tooltips.
- `client/src/services/jobs.ts`: Add `getJobAnalysis` API call and corresponding types.

### Established Patterns
- **Service Integration**: `ParserService` should call `WorkHistoryService`, `SkillsService`, etc., to gather user data for analysis.
- **MUI Components**: Use `CircularProgress` or a specialized Gauge component for the score. Use `Grid2` for the side-by-side layout.
- **RTK Query**: Define a new `getJobAnalysis` query in the `jobsApi` slice to keep analysis data separate from the main job record.

## Deferred Ideas
- **Manual Match Override**: Allowing users to manually link a keyword to a bullet if the parser missed it (Phase 36+).
- **Recency Decay**: Adjusting weights based on how long ago a job ended (Phase 37+).
