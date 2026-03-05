# Phase 35: Match Analysis & Scoring - Research

**Researched:** 2026-03-03
**Domain:** Weighted match scoring, data visualization, and resume-JD comparison.
**Confidence:** HIGH

## Summary

Phase 35 implements the core "intelligence" of the application: determining how well a user's existing profile (work history, skills, etc.) matches a specific Job Description (JD). This requires a deterministic, weighted scoring algorithm and a clear visualization of match provenance (where matches were found).

**Primary recommendation:** Use a server-side scoring engine that aggregates all user profile sections and applies a source-weighted max-pooling strategy for each keyword, visualized via the MUI X Gauge component and a side-by-side comparison grid.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **Weighted Scoring Strategy**:
  - **Weights**: Work History: 1.0, Projects: 0.8, Skills: 0.5, Education/Training: 0.3.
  - **Proficiency/Strength**: EXPERT: 1.0, ADVANCED: 0.8, INTERMEDIATE: 0.6, BEGINNER: 0.4.
  - **Frequency**: Binary matching per keyword (once matched, it's counted at the highest available weight).
  - **Normalization**: Use canonical IDs from Phase 34 taxonomy.
- **Analysis Visualization & Layout**:
  - **Match Overview**: Circular Gauge at the top.
  - **Comparison View**: Side-by-side layout (Matched vs. Missing).
  - **Provenance**: Hovering shows source (e.g., "Found in: Work History @ Acme Corp").
- **Color Coding**:
  - `GREEN` (80%+): "Excellent Match"
  - `YELLOW` (50-79%): "Good Match"
  - `RED` (<50%): "Poor Match"
- **Matching Scope**: Sources include `WorkHistory`, `Skills`, `Projects`, `Education`, and `Training`.

### Claude's Discretion
- **Summary Text Generation**: Recommend template-based logic using category-level match densities.
- **Target Match Score**: 85% suggested to encourage optimization.
- **Implementation Specifics**: Service integration and RTK Query structure.

### Deferred Ideas (OUT OF SCOPE)
- **Manual Match Override**: Linking keywords manually.
- **Recency Decay**: Weighting based on how long ago a job ended.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| ANALYSIS-02 | User can see a Matched vs Missing list comparing the JD to their resume content. | Side-by-side Grid2 layout with provenance tooltips. |
| ANALYSIS-03 | User can view a keyword coverage match score. | Weighted scoring algorithm (Source * Proficiency) / N. |
| SUGGEST-03 | Match score is weighted to prioritize keywords in work history over raw skill lists. | Source weights: WorkHistory(1.0) vs Skills(0.5). |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @mui/material | ^7.3.8 | UI Components | Project core library. |
| @mui/x-charts | ^8.27.0 | Circular Gauge | Official MUI component for high-quality data viz. |
| @reduxjs/toolkit | ^2.11.2 | State Management | Standard for RTK Query and global state. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| lodash | ^4.17 | Utilities | Use `_.maxBy` or `_.groupBy` for score aggregation. |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| @mui/x-charts | CircularProgress | CircularProgress is for loading, lacks labels/arcs control of Gauge. |
| Custom SVG | Recharts | MUI X Gauge integrates better with the existing theme. |

**Installation:**
```bash
npm install @mui/x-charts
```

## Architecture Patterns

### Recommended Project Structure
```
server/src/
├── parser/
│   ├── parser.service.ts   # Main scoring logic
│   └── types.ts            # Scoring result types
client/src/features/jobs/
├── components/
│   ├── JobAnalysisView.tsx # Main feature page
│   ├── MatchGauge.tsx      # Circular Gauge wrapper
│   └── MatchComparison.tsx # Side-by-side list
└── services/
    └── jobsApi.ts          # getJobAnalysis query
```

### Pattern 1: Source-Weighted Max-Pooling
For each unique keyword extracted from the JD, we scan the user's profile across multiple sections. Since a keyword might appear in both Work History and Skills, we take the **maximum** weighted score available for that keyword.

**Scoring Algorithm:**
1. Let $K$ be the set of unique canonical keyword IDs in the JD.
2. For each $k \in K$, calculate $Score_k = \max(Weight_{source} \times Factor_{proficiency})$.
3. Total Score $S = \frac{\sum_{k \in K} Score_k}{|K|} \times 100$.

### Anti-Patterns to Avoid
- **Client-side Scoring:** Do NOT perform matching on the client. It requires fetching the entire user profile (heavy) and exposes logic.
- **Binary Count only:** Simple keyword counting ignores the "quality" of the match (e.g., matching in a Bullet is more valuable than just listing in Skills).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Circular Gauge | Custom SVG Arc | MUI X Gauge | Handles responsive sizing, accessibility, and themes. |
| Provenance UI | Custom Popover | MUI Tooltip | Standardizes hover behavior and positioning. |
| Keyword Extraction | Custom Regex | ParserService | Re-use the longest-match-first logic from Phase 34. |

## Common Pitfalls

### Pitfall 1: Diluted Denominator
**What goes wrong:** A JD with 50+ keywords makes it nearly impossible to get a high score, frustrating users.
**How to avoid:** Consider "Priority" keywords (frequency > 1) as a separate sub-score or give them higher importance in the denominator calculation.

### Pitfall 2: Performance Bottleneck
**What goes wrong:** Scoring requires fetching WorkHistory, Projects, Skills, Edu, and Training for every analysis.
**How to avoid:** Use a single Prisma query with multiple `include` or parallel `Promise.all` calls. Cache the taxonomy regex in the `ParserService` singleton.

### Pitfall 3: Accuracy vs. Recall
**What goes wrong:** User has "NodeJS" in profile, JD asks for "Node.js".
**How to avoid:** Always map both to the canonical ID `node-js` before matching. This is handled by the Phase 34 taxonomy aliases.

## Code Examples

### MUI X Gauge (v8+)
```tsx
import { Gauge, gaugeClasses } from '@mui/x-charts/Gauge';

const getMatchColor = (score: number) => {
  if (score >= 80) return '#4caf50'; // Green
  if (score >= 50) return '#ffb74d'; // Yellow/Orange
  return '#f44336'; // Red
};

export const MatchGauge = ({ score }: { score: number }) => (
  <Gauge
    value={score}
    width={200}
    height={200}
    innerRadius="80%"
    outerRadius="100%"
    sx={{
      [`& .${gaugeClasses.valueArc}`]: {
        fill: getMatchColor(score),
      },
      [`& .${gaugeClasses.valueText}`]: {
        fontSize: 40,
        fontWeight: 'bold',
      },
    }}
    text={({ value }) => `${value}%`}
  />
);
```

### Server-side Weighted Logic
```typescript
// server/src/parser/parser.service.ts

async analyzeJob(jobId: string, userId: string) {
  const profile = await this.prisma.user.findUnique({
    where: { id: userId },
    include: { 
      workHistories: { include: { bullets: true } },
      skills: true,
      projects: true,
      education: true 
    }
  });

  // 1. Extract IDs from JD
  const jdKeywords = this.extractKeywords(job.description);
  const uniqueJdIds = [...new Set(jdKeywords.map(k => k.canonicalId))];

  // 2. Map Profile to Keyword IDs with Scores
  // Use a Map<string, BestMatch> for O(1) lookup
  const profileMatches = this.mapProfileToKeywords(profile);

  // 3. Calculate
  let totalScore = 0;
  const matched = [];
  const missing = [];

  for (const id of uniqueJdIds) {
    const match = profileMatches.get(id);
    if (match) {
      totalScore += match.score; // match.score is Weight * Proficiency
      matched.push({ id, ...match });
    } else {
      missing.push(id);
    }
  }

  const finalScore = Math.round((totalScore / uniqueJdIds.length) * 100);
  return { finalScore, matched, missing };
}
```

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest (Client) / Jest (Server) |
| Config file | vitest.config.ts / jest.config.js |
| Quick run command | `npm test` |
| Full suite command | `npm run test:run` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command |
|--------|----------|-----------|-------------------|
| ANALYSIS-03 | Calculate weighted score correctly for mixed sources. | Unit | `npm run test:server parser.service.spec.ts` |
| ANALYSIS-02 | Display matched and missing keywords in UI. | Component | `npm run test:client JobAnalysisView.test.tsx` |
| SUGGEST-03 | Work History match > Skill match in total score. | Integration | `npm run test:server scoring.integration.spec.ts` |

### Wave 0 Gaps
- [ ] `server/src/parser/__tests__/scoring.spec.ts` — needs to cover weighted edge cases.
- [ ] `client/src/features/jobs/components/__tests__/JobAnalysisView.spec.tsx` — needs to verify Gauge colors.

## Sources

### Primary (HIGH confidence)
- **MUI X Charts Documentation**: Verified Gauge component API and v8 customization classes.
- **Prisma Schema**: Verified existing models for User, Skill, WorkHistory, etc.
- **Phase 34 Codebase**: Verified `ParserService` extraction logic.

### Secondary (MEDIUM confidence)
- **ATS Best Practices**: Standard weighting patterns for resume/JD matching (Work History usually weighted 2-3x higher than self-claimed skills).

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - MUI v7 and MUI X v8 are stable.
- Architecture: HIGH - Deterministic matching is well-defined.
- Pitfalls: MEDIUM - Real-world "Score Volatility" needs testing with various JD sizes.

**Research date:** 2026-03-03
**Valid until:** 2026-04-03
