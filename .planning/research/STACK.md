# Technology Stack: Milestone v3.0 (Intelligence & Sharing)

**Project:** Resume Hub
**Researched:** 2026-03-05
**Milestone Focus:** Public Sharing, Advanced Matching Intelligence, and Technical Refactoring.

## Recommended Stack Additions

### Advanced Intelligence & NLP
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| `natural` | ^8.0.1 | NLP Engine | Best-in-class Node.js library for tokenization, N-grams (1-3 tokens), stemming, and Levenshtein similarity. |
| `Open Skills Taxonomy` | JSON | Skill Normalization | Open-source dataset (e.g., Tanova) to map aliases (e.g., "React.js", "JS") to canonical names ("React", "JavaScript"). |

### Public Sharing & Analytics
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| `nanoid` | ^5.0.0 | Unique Identifiers | Generates short (8-12 char), non-guessable, URL-friendly IDs for public sharing. |
| `slugify` | ^1.6.0 | Readable Slugs | Converts user-provided titles into URL slugs (e.g., "Software-Engineer-Resume"). |
| `express-useragent` | ^1.0.15 | Device Analytics | NestJS middleware to extract browser, OS, and platform info from share-link requests. |

### Technical Excellence (Refactoring)
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| `react-error-boundary` | ^5.0.0 | Error Handling | Standardizes crash reporting and "Try Again" UI across the client. |
| `zod` | ^3.24.0 | Schema Validation | More performant and developer-friendly than `class-validator` for complex, nested resume structures. |

## Supporting Libraries
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `date-fns` | ^4.1.0 | Analytics Date Logic | For generating "Last 7 Days" or "Monthly" view reports in the dashboard. |
| `recharts` | ^2.15.0 | Analytics Visuals | Already in project? (Check: `@mui/x-charts` is currently used). Stick to `@mui/x-charts` for consistency. |

## Alternatives Considered

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| **Slugs** | `nanoid` | `uuid v4` | UUIDs are too long (36 chars) and make sharing URLs look cluttered. |
| **Analytics** | `Internal` | `Google Analytics` | Privacy-first; we only need simple view counts and device types, not full session tracking. |
| **NLP** | `natural` | `compromise` | `natural` has better support for N-grams and string similarity algorithms (Jaro-Winkler). |
| **Normalization** | `Open Taxonomy` | `Lightcast API` | API calls are slower and potentially expensive; a local JSON taxonomy is sufficient for MVP. |

## Installation

### Server (NestJS)
```bash
# Core NLP and Analytics
npm install natural nanoid express-useragent
npm install -D @types/natural @types/express-useragent
```

### Client (React)
```bash
# Error handling and Slugs
npm install react-error-boundary nanoid slugify zod
```

## Integration Points

### 1. MatchIntelligenceService (Server)
A new service to encapsulate skill extraction:
- `extractSkills(text: string)`: Uses `natural` to generate unigrams/bigrams.
- `normalize(skill: string)`: Matches against the `Open Skills Taxonomy` JSON.
- `calculateMatch(resume: Resume, jd: string)`: Weighted scoring algorithm.

### 2. AnalyticsInterceptor (Server)
A NestJS Interceptor applied to the `@Public()` share route:
- Captures `req.useragent` and `req.ip`.
- Asynchronously saves a `ResumeView` record in Prisma.

### 3. AppErrorBoundary (Client)
A top-level wrapper in `main.tsx` or `App.tsx` that catches rendering errors and displays a user-friendly fallback, logging the error to the backend.

### 4. Schema Consolidation
Move from `class-validator` (Decorators) to `zod` (Schemas) for the `Resume` model to allow shared validation logic between Client (forms) and Server (Prisma/API).

## Sources
- [Natural Node NLP](https://github.com/NaturalNode/natural)
- [Open Skills Taxonomy (Tanova)](https://tanova.ai/open-skills)
- [NestJS Error Filters](https://docs.nestjs.com/exception-filters)
- [React 19 Compatibility Docs](https://react.dev/blog/2024/12/05/react-19)
