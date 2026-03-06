# Milestone v3.0 Requirements: Sharing, Intelligence & Technical Excellence

## Overview
This milestone focuses on transforming **Resume Hub** into a professional sharing platform with enhanced matching intelligence and a more maintainable codebase. Key highlights include secure public resume links, advanced NLP-driven job matching, and a comprehensive refactor of core components.

---

## 1. Resume Sharing & Privacy (SHARE)

Users can share their resumes with recruiters and hiring managers via secure public links while maintaining control over their personal data.

| REQ-ID | Requirement | Description |
|--------|-------------|-------------|
| **SHARE-01** | Public Sharable Links | Users can toggle a resume's visibility to "Public" and generate a secure, unique URL (using NanoID) for sharing. |
| **SHARE-02** | PII Stripping (Public View) | Publicly shared resumes must automatically hide sensitive contact info (email, phone, address) by default. |
| **SHARE-03** | Search Engine Privacy | Public resume pages must include `noindex` headers to prevent indexing by search engines. |
| **SHARE-04** | Private Access | If a resume is toggled to "Private," the public link must immediately return a 404 or "Not Found" message. |

---

## 2. Advanced Match Intelligence (INTEL)

The job matching engine is upgraded to provide more accurate scores and actionable insights using natural language processing.

| REQ-ID | Requirement | Description |
|--------|-------------|-------------|
| **INTEL-01** | Skill Normalization | The system recognizes synonyms and variations (e.g., "JS" = "JavaScript") when calculating match scores. |
| **INTEL-02** | N-gram Phrase Extraction | The system extracts and matches multi-word phrases (e.g., "Machine Learning," "Software Engineer") from job descriptions. |
| **INTEL-03** | Implied Skill Suggestions | The system suggests related skills based on the job description (e.g., suggesting "React" if "Next.js" is mentioned). |
| **INTEL-04** | Match Transparency | Users can see a breakdown of exactly why their resume matched or missed specific keywords/phrases. |

---

## 3. Technical Excellence (REFACT)

Core architectural improvements to ensure the application remains stable and maintainable as it scales.

| REQ-ID | Requirement | Description |
|--------|-------------|-------------|
| **REFACT-01** | ResumeBuilder Refactor | Deconstruct the monolithic `ResumeBuilder` component into smaller, specialized hooks and sub-components. |
| **REFACT-02** | ResumePDF Refactor | Decouple the PDF generation logic from the main UI and organize it into modular templates. |
| **REFACT-03** | Shared Zod Schemas | Implement `zod` schemas for data validation that are shared between the client and server. |
| **REFACT-04** | Centralized Error Handling | Implement a unified API error handling utility to provide consistent user feedback across the app. |
| **REFACT-05** | Routing & Layout Cleanup | Refactor `App.tsx` to use a centralized, DRY pattern for protected routes and authenticated layouts. |

---

## Future Requirements (Out of Scope)
- **SHARE-05**: Custom Slugs (e.g., `/r/jdoe-senior-eng`) - *Deferred to v3.1*
- **SHARE-06**: View Analytics (tracking visitor stats) - *Deferred to v3.1*
- **SHARE-07**: Password-protected links - *Deferred to v3.2*
- **INTEL-05**: LLM-based Contextual Verification - *Out of scope due to cost/latency*
- **REFACT-06**: Automated Visual Regression for PDF - *Deferred to v3.1*

---

## Traceability

| REQ-ID | Phase | Status |
|--------|-------|--------|
| SHARE-01 | Phase 50 | Complete |
| SHARE-02 | Phase 47 | Complete |
| SHARE-03 | Phase 47 | Complete |
| SHARE-04 | Phase 50 | Complete |
| INTEL-01 | Phase 48 | Complete |
| INTEL-02 | Phase 48 | Complete |
| INTEL-03 | Phase 48 | Complete |
| INTEL-04 | Phase 48 | Complete |
| REFACT-01 | Phase 46 | Complete |
| REFACT-02 | Phase 46 | Complete |
| REFACT-03 | Phase 46 | Complete |
| REFACT-04 | Phase 46 | Complete |
| REFACT-05 | Phase 46 | Complete |
