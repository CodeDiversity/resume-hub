# Feature Landscape: Job Analysis & Keyword Matching

**Domain:** Resume Optimization / Job Matching
**Researched:** 2026-03-03

## Table Stakes

Features users expect in a modern job analysis tool. Missing these makes the feature feel incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| **Keyword Extraction** | Users need to know exactly which technical and soft skills the JD emphasizes. | Medium | Requires a robust taxonomy of tech terms + regex-based parsing. |
| **Match Score** | Provides a quick "at-a-glance" metric of compatibility. | Low | Simple weighted calculation: (Matches / Total Keywords). |
| **Matched vs. Missing List** | Clear visual feedback (e.g., Green/Red) on JD keyword coverage. | Low | Straightforward UI comparison between JD and Resume content. |
| **JD Text Highlighting** | Highlighting keywords directly in the JD text for context. | Medium | Requires mapping extracted keywords back to their positions in the JD string. |

## Differentiators

Features that set "Resume Hub" apart, leveraging the existing Bullet and Skill libraries.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| **Bullet Library Suggestions** | Suggests existing bullets from the user's library that match "Missing" JD keywords. | High | Requires searching the entire Bullet Library for JD keywords and ranking relevance. |
| **Skill Library Integration** | One-click add for matching skills from the user's "Skill Library" that aren't yet on the resume. | Medium | Connects the v2.0 Skills feature directly to the Analysis view. |
| **Weighted Scoring (Contextual)** | Keywords found in "Work Experience" bullets are weighted higher than those found only in "Skills" lists. | Low | Encourages achievement-based inclusion over keyword stuffing. |
| **Actionable "Fix" Checklist** | A step-by-step list (e.g., "Add 'Agile' to your summary") that updates in real-time as the user builds. | Medium | Bridges the gap between Analysis and the Resume Builder. |

## Anti-Features

Features to explicitly NOT build, based on project constraints and common user frustrations.

| Anti-Feature | Why Avoid | What to Do Instead |
|--------------|-----------|-------------------|
| **AI Bullet Generation** | Project constraint: "No AI writing." Users value their own credibility and "voice." | Use **Bullet Templates** and **Library Suggestions** from their own history. |
| **Keyword Stuffing Prompts** | ATS systems now penalize unnatural repetition; it also looks poor to human reviewers. | Suggest **integrating** keywords into specific achievement-based bullets. |
| **Black-box Match Scoring** | Users find arbitrary scores (e.g., "75%") frustrating if they don't know why or how to fix it. | Provide a **transparent breakdown** of exactly which keywords are contributing to the score. |
| **Heavy NLP Dependencies** | Minimizes performance overhead and complexity. | Use **Regex + Tech Taxonomy + Fuzzy String Matching** (Levenshtein) for deterministic results. |

## Feature Dependencies

```
JD Parser (v1.0) → Keyword Extraction (v2.3)
Bullet Library (v1.0) → Bullet Suggestions (v2.3)
Skill Library (v2.0) → Skill Suggestions (v2.3)
Keyword Matching (v2.3) → Resume Builder UI Updates (v2.3)
```

## MVP Recommendation

Prioritize the connection between the **Job Analysis** and the **User's Library**:

1.  **Dedicated "Analysis & Match" View**: Split-screen showing the JD and the "Keyword Coverage Report."
2.  **"Missing but in Library" Suggestions**: This is the "killer feature"—surfacing bullets the user *already wrote* but forgot to include for this specific job.
3.  **Deterministic Matching Engine**: Implement a robust tech taxonomy matching engine using Regex and Fuzzy matching (no AI).
4.  **One-Click "Add to Resume"**: From the Analysis view, users should be able to click a suggested bullet or skill and have it added to the current resume draft.

**Defer:**
- Automated JD fetching from URL (Complexity: Scrapers are brittle; paste JD is sufficient for MVP).
- Advanced "Tone/Sentiment" analysis.

## Sources

- [Teal Productivity Tools for Job Search](https://www.tealhq.com/)
- [Jobscan - ATS Keyword Matcher](https://www.jobscan.co/)
- [Non-AI Keyword Matching Strategies (Regex/Fuzzy)](https://medium.com/@amygb)
- [Industry Standards for Tech Keyword Matching 2024-2025] (Web Research)
