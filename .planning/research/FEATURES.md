# Feature Landscape: Milestone v3.0 (Sharing, Intelligence & Technical Excellence)

**Domain:** Resume Hub (SaaS for Tech Job Seekers)
**Researched:** 2026-03-05
**Milestone Focus:** Public Sharing, Match Intelligence, Peer Feedback, Technical Refactoring.

## Table Stakes

Features users expect in a modern resume platform. Missing these makes the product feel incomplete or "un-professional."

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| **Public Sharable Links** | Standard for modern portfolios; easier than sending PDFs via email/LinkedIn. | Medium | Requires dynamic routing and `is_public` state management. |
| **Custom Slugs** | Professionalism; users want `resume.hub/jdoe` not `resume.hub/550e8400-e29b`. | Low | Requires unique constraint and URL-safe validation on `slug` field. |
| **Skill Normalization** | "React.js" and "React" should be treated as the same skill in matching. | Medium | Use canonical mapping and basic lemmatization. |
| **Basic View Analytics** | Users want to know if their link was actually opened by a recruiter. | Medium | Count unique views (IP-based de-duplication) and capture referrers. |
| **Centralized Error Handling** | System-wide consistency for toast notifications and error pages. | Low | Critical for "Technical Excellence" goal. |

## Differentiators

Features that set Resume Hub apart from basic PDF builders and generic portfolio sites.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| **N-gram Phrase Extraction** | Finds multi-word skills like "Natural Language Processing" that simple tokenizers miss. | Medium | Improves match accuracy significantly for niche tech roles. |
| **Implied Skill Suggestions** | Suggests "JavaScript" if "React" is present; helps users fill "hidden" keyword gaps. | High | Requires a Skill Taxonomy or Knowledge Graph (e.g., ESCO). |
| **Inline Peer Annotations** | Allows mentors to comment on specific bullet points (Google Docs style). | High | Requires a "Review Mode" UI and comment threading state. |
| **Password Protected Links** | Security for users sharing resumes with sensitive project details or PII. | Medium | Simple auth wall before rendering the public view. |
| **Match Transparency** | Explaining *why* a match score is X (e.g., "Missing trigram 'Cloud Native Architecture'"). | Medium | Moves beyond "black box" AI scores. |

## Anti-Features

Features to explicitly NOT build to maintain focus and user trust.

| Anti-Feature | Why Avoid | What to Do Instead |
|--------------|-----------|-------------------|
| **Social Feed / Networking** | Becomes a distraction; users want a tool, not another LinkedIn. | Stick to 1-to-1 peer feedback loops. |
| **Automatic Public Search** | Privacy risk; users may not want their resume indexed by Google by default. | Default to `noindex` tag; let users opt-in to "Search Discovery." |
| **AI Resume Writing** | Lowers quality; users should write their own bullets to ensure truthfulness. | Provide "AI Suggestions" or "Implied Skills" but keep user in the driver's seat. |
| **Forced PII Exposure** | Security risk. | Provide a "Mask PII" toggle for public links (hide email/phone). |

## Feature Dependencies

```mermaid
graph TD
    A[Public Sharable Links] --> B[Custom Slugs]
    A --> C[View Analytics]
    A --> D[Password Protection]
    A --> E[Peer Feedback Mode]
    
    F[JD Parser v2.3] --> G[Skill Normalization]
    G --> H[N-gram Extraction]
    H --> I[Implied Skill Suggestions]
    I --> J[Advanced Match Score]
    
    K[Technical Excellence] --> L[Refactor ResumeBuilder]
    L --> E
    K --> M[Centralized Routing]
```

## MVP Recommendation (v3.0)

Prioritize these for the v3.0 release to deliver maximum value with manageable complexity.

1.  **Public Sharing Foundation:** Implement `is_public` flag, custom slugs, and a basic "Public View" page with `noindex`.
2.  **Basic Analytics:** Track views and referrers (LinkedIn, Email, etc.) to give users immediate feedback.
3.  **Skill Normalization & N-grams:** Upgrade the parser to handle synonyms and multi-word phrases to improve the "Match Analysis" from v2.3.
4.  **Refactor `ResumeBuilder`:** Split the monolithic component before adding "Review Mode" or "Public View" toggles to it.

**Defer:** Implied Skill Suggestions (High complexity), Inline Annotations (Phase 2 of Feedback).

## Sources

- [Google Search: Public resume sharing best practices]
- [NLP Patterns: N-grams and Skill Normalization in ATS]
- [React Patterns: Refactoring large components with Hooks and Composition]
- [Project v2.3 Context: Existing JD Parser and Match Analysis]
