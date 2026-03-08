# API Endpoints

This document provides comprehensive documentation for the Resume Hub REST API endpoints related to job analysis.

## Authentication

All endpoints require a JWT Bearer token for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Endpoints

### GET /jobs/:id/analysis

Analyze a saved job description against the user's profile to generate match insights.

**Source:** `server/src/jobs/jobs.controller.ts` (lines 40-43)

#### Request

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | string (UUID) | The unique identifier of the saved job |

**Headers:**
| Header | Required | Description |
|--------|----------|-------------|
| Authorization | Yes | JWT Bearer token |

#### Response

Returns a complete `JobAnalysis` object:

```json
{
  "score": 75,
  "summary": "Good match with some skill gaps",
  "matched": [...],
  "missing": [...],
  "suggestions": [...],
  "breakdown": [...],
  "keywords": [...]
}
```

#### Orchestrator Flow

The analysis flow follows this sequence:

1. **Controller** (`JobsController.analyze()`) - Receives the request with job ID and user ID
2. **Service** (`JobsService.analyzeJob()`) - Orchestrates the analysis process
3. **Orchestrator** (`JobAnalysisOrchestratorService.analyzeSavedJobDescription()`) - Executes the full analysis pipeline

The orchestrator performs these steps:
- Fetch saved job with `jobDescription` from database
- Fetch user profile (workHistory, projects, skills, education, training)
- Fetch bullet library for content suggestions
- Run parser engine analysis with all fetched data

---

### POST /parser/analyze

> **Legacy Endpoint** - Prefer using `GET /jobs/:id/analysis` for new implementations.

Analyze a job description using the legacy parser endpoint.

**Source:** `server/src/parser/parser.controller.ts` (lines 16-25)

#### Request

**Headers:**
| Header | Required | Description |
|--------|----------|-------------|
| Authorization | Yes | JWT Bearer token |

**Body:**
```json
{
  "jobId": "uuid-string"
}
```

| Field | Type | Description |
|-------|------|-------------|
| jobId | string | The unique identifier of the saved job |

#### Response

Returns the same `JobAnalysis` object as `GET /jobs/:id/analysis`.

---

## Response Types

### JobAnalysis Schema

**Source:** `shared/src/analysis.schema.ts` (lines 154-170)

```typescript
{
  score: number;        // 0-100 match score
  summary: string;      // Human-readable summary
  matched: MatchedKeyword[];
  missing: MissingKeyword[];
  suggestions: Suggestion[];
  breakdown: BreakdownGroup[];
  keywords: Keyword[];
}
```

### MatchedKeyword

Keywords found in both the job description and user profile.

```typescript
{
  canonicalId: string;      // Unique identifier for the keyword
  score: number;           // Match score for this keyword
  isPriority: boolean;    // Whether this is a priority keyword
  provenance: Provenance[]; // Where this keyword was found in user's profile
  category: string;        // Keyword category (e.g., "skill", "technology")
  matchType?: MatchType;   // Type of match (exact, expanded, phrase_exact, phrase_partial, implied)
  rationale?: string;      // Explanation of the match
  sourceTerms?: string[];  // Original terms that matched
  scoreFactors?: ScoreFactor[]; // Detailed scoring factors
  priorityScore?: number; // Computed priority score
  priorityFactors?: {
    gapSeverity: number;
    scoreImpact: number;
    actionability: number;
    frequency: number;
  };
}
```

### MissingKeyword

Keywords in the job description that were not found in the user's profile.

```typescript
{
  canonicalId: string;      // Unique identifier for the keyword
  isPriority: boolean;      // Whether this is a priority keyword
  category: string;         // Keyword category
  gapType?: GapType;        // Type of gap (direct_missing, phrase_gap, implied_recommendation)
  rationale?: string;       // Explanation of why this gap exists
  sourceTerms?: string[];   // Job description terms
  scoreFactors?: ScoreFactor[];
  priorityScore?: number;
  priorityFactors?: {
    gapSeverity: number;
    scoreImpact: number;
    actionability: number;
    frequency: number;
  };
}
```

### Suggestion

Actionable recommendations based on the analysis.

```typescript
{
  id: string;               // Unique identifier
  keyword: string;          // Related keyword
  category: SuggestionCategory; // EXISTING_BULLET | EXISTING_SKILL | CONTENT_GAP
  action: ActionType;       // ADD_TO_RESUME | CREATE_CONTENT | UPDATE_SKILLS
  title: string;            // Short title for the suggestion
  description: string;      // Detailed explanation
  metadata: {
    bulletId?: string;      // Related bullet point ID
    skillId?: string;       // Related skill ID
    contentHint?: string;   // Hint for content creation
    keyword?: string;       // Associated keyword
    category?: string;      // Category
  };
  rationale?: string;       // Why this suggestion is recommended
}
```

### BreakdownGroup

Grouped breakdown of matched and missing items.

```typescript
{
  id: string;                    // Unique identifier
  title: string;                 // Group title
  kind: 'matched' | 'missing' | 'advisory';  // Type of group
  items: BreakdownItem[];        // Items in this group
}
```

### Keyword

Extracted keyword from job description.

```typescript
{
  text: string;         // Keyword text
  category: string;     // Category (e.g., "skill", "tool")
  startIndex: number;   // Position in job description
  length: number;       // Length of keyword
  canonicalId: string;   // Canonical identifier
}
```

### Enums

**MatchType:**
- `exact` - Direct match
- `expanded` - Matched via synonyms
- `phrase_exact` - Exact phrase match
- `phrase_partial` - Partial phrase match
- `implied` - Implied by context

**GapType:**
- `direct_missing` - Keyword not found in profile
- `phrase_gap` - Phrase gap detected
- `implied_recommendation` - Implied recommendation

**ActionType:**
- `ADD_TO_RESUME` - Add to resume
- `CREATE_CONTENT` - Create new content
- `UPDATE_SKILLS` - Update skills

**SuggestionCategory:**
- `EXISTING_BULLET` - Related to existing bullet point
- `EXISTING_SKILL` - Related to existing skill
- `CONTENT_GAP` - Content gap identified

---

## Client States

From a client perspective, the analysis endpoint can return these states:

- **Loading**: Analysis is in progress
- **Empty**: No job description or profile data available
- **Error**: Analysis failed (invalid job ID, unauthorized, etc.)
- **Retry**: Temporary failure, client should retry

---

## Example Requests

### GET /jobs/:id/analysis

```bash
curl -X GET "http://localhost:3000/jobs/123e4567-e89b-12d3-a456-426614174000/analysis" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### POST /parser/analyze

```bash
curl -X POST "http://localhost:3000/parser/analyze" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{"jobId": "123e4567-e89b-12d3-a456-426614174000"}'
```

---

## Error Responses

| Status | Description |
|--------|-------------|
| 401 Unauthorized | Missing or invalid JWT token |
| 404 Not Found | Job not found or not owned by user |
| 500 Internal Server Error | Analysis failed |
