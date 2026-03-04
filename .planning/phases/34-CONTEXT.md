# Phase 34 Context: Keyword Extraction & Highlighting

## Goal
Implement deterministic keyword extraction from Job Descriptions (JDs) with inline highlighting in a dedicated Analysis view.

## Decisions

### 1. Taxonomy & Matching logic
- **Source**: Use a version-controlled `taxonomy.json` on the server containing ~500+ common tech keywords, soft skills, and tools.
- **Categorization**: Match the existing `SkillCategory` enum: `TECHNICAL`, `SOFT`, `TOOL`.
- **Strategy**: Longest-match-first regex to prevent "React" from shadowing "React Native".
- **Normalization**: Case-insensitive matching with canonical ID mapping (e.g., "JS" -> "javascript").

### 2. UI & Interaction
- **Analysis View**: A dedicated tab or section in the Job detail page (separate from the Edit form).
- **Highlighting**: Use `dangerouslySetInnerHTML` (safely sanitized) or a component-based text splitter to wrap keywords in themed `<span>` tags.
- **Visuals**: MUI-consistent highlights (e.g., `theme.palette.primary.light` with low opacity).
- **Tooltips**: Hovering over a highlighted keyword shows its category.

### 3. Data & Persistence
- **Schema Update**: Add `keywords Json` to the `Job` model in Prisma.
- **Storage Format**: Store an array of objects: `[{ text: "React", category: "TECHNICAL", startIndex: 45, length: 5 }]`.
- **Trigger**: Extraction occurs on the server during `Job` create/update actions.

### 4. Integration
- **Parser Service**: Refactor `ParserService.extractKeywords` to use the new taxonomy-based engine instead of simple stopword removal.
- **API**: The `GET /jobs/:id` endpoint will return the pre-calculated keywords for immediate rendering.

## Code Context

### Relevant Files
- `server/src/parser/parser.service.ts`: The extraction engine.
- `server/prisma/schema.prisma`: Needs the `keywords` field added to the `Job` model.
- `client/src/features/jobs/components/JobCard.tsx` / `JobList.tsx`: Entry points to the new Analysis view.
- `client/src/services/jobs.ts`: Update types to include `keywords`.

### Established Patterns
- **MUI Theming**: Use `sx` props and theme variables for highlight colors.
- **NestJS Services**: Extraction logic should remain in `ParserService` but be called by `JobsService`.
- **RTK Query**: Ensure the `jobsApi` invalidates correctly so the Analysis view updates after an edit.

## Deferred Ideas
- **User-Defined Keywords**: Allowing users to add their own keywords to the global taxonomy (save for Phase 35+).
- **"Ignore" Keyword**: Hiding false positives (save for Phase 35+).
