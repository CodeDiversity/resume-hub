# Technology Stack

**Project:** Resume Hub
**Researched:** 2025-03-03
**Status:** v2.3 Job Analysis & Keyword Matching

## Recommended Stack Additions

To implement high-accuracy job analysis and semantic keyword matching, the following libraries are recommended for addition to the existing NestJS/React stack.

### Core AI & Analysis
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| `openai` | `6.25.0` | Embeddings & Extraction | Industry standard for generating vector embeddings and high-quality structured extraction from JDs. |
| `ai` | `6.0.108` | Vercel AI SDK | Provides standardized patterns for "AI Core" (server-side) and "AI UI" (client-side), making extraction more robust and testable. |
| `zod` | `4.3.6` | Structured Extraction | Used with the AI SDK to enforce strict schemas for extracted job requirements (skills, responsibilities, seniority). |

### Matching & Math
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| `compute-cosine-similarity` | `1.1.0` | Semantic Matching | Efficiently calculates the distance between JD requirement vectors and User Bullet/Skill vectors. |
| `natural` | `8.0.1` | Text Preprocessing | Fallback for tokenization, stemming, and lightweight non-AI filtering (already partially used but needs formalization). |

### Infrastructure (Database)
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| `pgvector` | (Postgres Extension) | Vector Storage | Enables efficient similarity searches directly in PostgreSQL via Prisma. Crucial for matching JD requirements against a large bullet library. |

## Integration Strategy

### 1. Extraction Pipeline (Server)
The `ParserService` will be upgraded to use the Vercel AI SDK with a structured Zod schema:
- **Input:** Raw Job Description text.
- **Process:** LLM extracts technical skills, soft skills, and core responsibilities into a typed JSON object.
- **Output:** Structured `JobAnalysis` object stored in the database.

### 2. Matching Engine (Server)
A new `MatchingService` will:
- Convert extracted JD requirements into vector embeddings using `text-embedding-3-small`.
- Fetch user bullets and skills from the database.
- Perform a cosine similarity search to find the top 3-5 most relevant items for each JD requirement.
- Calculate a "Coverage Score" based on semantic overlap rather than exact word matching.

### 3. UI Implementation (Client)
- **State Management:** Use existing Redux Toolkit (RTK) to store analysis results.
- **Components:** New `JobAnalysisView` feature directory using MUI v7 (already installed).

## Alternatives Considered

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| Extraction | LLM (OpenAI) | Regex/Rule-based | Too brittle; misses multi-word phrases and context. |
| Matching | Vector Embeddings | TF-IDF | TF-IDF doesn't understand synonyms (e.g., "AWS" vs "Cloud"). |
| Similarity | `pgvector` | In-memory sort | Scalability; offloading similarity math to the DB is faster for large libraries. |

## Installation

### Server-side
```bash
# Core AI & Extraction
npm install openai@6.25.0 ai@6.0.108 zod@4.3.6

# Matching utilities
npm install compute-cosine-similarity@1.1.0 natural@8.0.1
```

### Database (Prisma)
Ensure the `pgvector` extension is enabled in your migration:
```sql
CREATE EXTENSION IF NOT EXISTS vector;
```
Then update `schema.prisma` to include vector fields (requires `previewFeatures = ["postgresqlExtensions"]`).

## Sources

- [Vercel AI SDK Documentation](https://sdk.vercel.ai/docs) (HIGH)
- [OpenAI API Reference](https://platform.openai.com/docs/api-reference) (HIGH)
- [Prisma pgvector Guide](https://www.prisma.io/docs/guides/other/pgvector) (HIGH)
- [NPM Search - Latest Versions 2025](https://www.npmjs.com/) (HIGH)
