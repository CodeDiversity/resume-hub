# Research Summary: Job Analysis & Keyword Matching (v2.3)

**Project:** Resume Hub
**Status:** Research Synthesis Complete
**Date:** 2025-03-03

## Executive Summary

The Resume Hub is evolving into a smart resume optimization platform with the introduction of **v2.3 Job Analysis & Keyword Matching**. This phase focuses on closing the "relevance gap" by allowing users to analyze job descriptions (JDs) and automatically surface the most relevant content from their existing bullet and skill libraries. 

The recommended approach leverages a hybrid of **LLM-based structured extraction** (using OpenAI and Vercel AI SDK) for job requirements and **Vector-based semantic matching** (using `pgvector` and `compute-cosine-similarity`) for surfacing existing user content. This ensures high accuracy and understands synonyms (e.g., "AWS" vs "Cloud") that simple keyword matching would miss. Key risks include lexical bias and performance overhead from frequent re-parsing; these will be mitigated by implementing a Skill Normalization layer and persisting pre-calculated embeddings for the user's library.

The UI will transition from a simple builder to an intelligent advisor, with foundational work from v2.2 (theming and navigation) providing the necessary design system for a complex split-screen Analysis View.

## Key Findings

### Technology Stack (STACK.md)
*   **AI Core:** OpenAI (`6.25.0`) for embeddings/extraction, Vercel AI SDK (`6.0.108`) for patterns, and Zod (`4.3.6`) for schema enforcement.
*   **Matching Engine:** `compute-cosine-similarity` for local math and `pgvector` (Postgres extension) for efficient database-level similarity searches.
*   **Infrastructure:** Prisma integration with PostgreSQL `vector` extension for scalable bullet/skill matching.

### Feature Landscape (FEATURES.md)
*   **Table Stakes:** Keyword extraction, match scoring (percentage), and matched/missing lists with JD highlighting.
*   **Differentiators:** **Bullet Library Suggestions** (surfacing existing bullets that match missing JD keywords) and Skill Library integration.
*   **Anti-Features:** No AI-generated bullets (preserve user voice) and no black-box scoring; transparency in match calculations is mandatory.

### Architecture Patterns (ARCHITECTURE.md)
*   **Theming:** Centralized design tokens and a theme factory (`app/theme/`) for consistency across new analysis views.
*   **Workflow:** In-flow bullet creation within the "Build Resume" page to reduce context switching, utilizing optimistic cache refreshes.
*   **Navigation:** Grouped, metadata-driven navigation for better Information Architecture and mobile parity.

### Critical Pitfalls (PITFALLS.md)
*   **Lexical Bias:** Avoid exact-string matching; use skill normalization and ontologies to handle synonyms.
*   **Context Blindness:** Use section detection (e.g., "Requirements" vs "Company") and N-grams for compound skills.
*   **Performance:** Pre-calculate and persist keywords/embeddings in a `keywords` column or table to avoid parsing the entire library on every request.

## Roadmap Implications

### Suggested Phase Structure

1.  **Phase 1: UI Foundation & Theming (v2.2)**
    *   **Rationale:** Establish the UI system and in-flow authoring before adding complex analysis views.
    *   **Delivers:** Tokenized theme, navigation rework, and inline bullet creation.
    *   **Pitfalls to Avoid:** Hard-coded styles and context-breaking navigations.

2.  **Phase 2: Extraction & Vector Infrastructure (v2.3 Start)**
    *   **Rationale:** Enable the infrastructure for AI analysis and vector storage.
    *   **Delivers:** `pgvector` integration, Zod-backed extraction pipeline, and keyword/embedding persistence for existing bullets.
    *   **Pitfalls to Avoid:** Performance degradation; must ensure GIN indexing and pre-calculation.

3.  **Phase 3: Matching Engine & Analysis UI**
    *   **Rationale:** Connect the extracted JD data with the user's library and provide the feedback loop.
    *   **Delivers:** Dedicated "Analysis & Match" view, coverage scoring, and "Missing but in Library" suggestions.
    *   **Pitfalls to Avoid:** Synonym gap (mitigated by vector similarity) and information overload (limit suggestions to top 5-7).

### Research Flags
*   **Deep Research Needed:** Phase 2 (pgvector + Prisma optimization) and Phase 3 (Matching Engine logic / "Importance Scoring").
*   **Standard Patterns:** Phase 1 (MUI Theming / Navigation) follows well-documented patterns and can skip deep research.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| **Stack** | HIGH | Modern, industry-standard choices (OpenAI + pgvector). |
| **Features** | HIGH | Clear differentiation from generic ATS checkers. |
| **Architecture** | MEDIUM | Transitioning from v2.2 UI work to v2.3 AI integration needs clear boundary definition. |
| **Pitfalls** | HIGH | Well-documented issues in NLP/Recruitment tech. |

### Gaps to Address
*   **Skill Hierarchy:** A formal tech-specific ontology (like MIND) needs to be selected or built to handle "Related Skills" (e.g., Next.js implies React).
*   **UI State Sync:** Technical design required for how "Suggested Bullets" selected in the Analysis view persist into the Resume Builder draft state without losing unsaved changes.

## Sources
*   [Vercel AI SDK Documentation](https://sdk.vercel.ai/docs)
*   [Prisma pgvector Guide](https://www.prisma.io/docs/guides/other/pgvector)
*   [MIND Tech Ontology (Synonyms & Hierarchies)](https://github.com/MIND-TechAI/MIND-tech-ontology)
*   [Jobscan / TealHQ Feature Audits](https://www.jobscan.co/)
*   Internal Code Audit: `server/src/parser/parser.service.ts`
