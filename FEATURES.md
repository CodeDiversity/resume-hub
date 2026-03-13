# Resume Hub - Features Document

## Introduction

Resume Hub is a comprehensive resume management application designed to help job seekers track their applications, analyze job requirements, and build tailored resumes. The application consists of a NestJS backend with Prisma/PostgreSQL and a React frontend with Redux Toolkit and Material UI.

This document catalogs all identified features across both backend and frontend systems, providing a reference for future development planning.

---

## Backend Features

### Core Analysis Features

#### 1. Job Description Parser Engine
**Description:** NLP-based system that analyzes job descriptions to extract keywords, concepts, and requirements using wink-nlp for natural language processing.

**Why it's useful:** Enables automated matching between user profiles and job requirements, providing actionable insights for resume tailoring.

**Complexity:** High

- Keyword extraction from job descriptions
- Taxonomy-based concept mapping (TECHNICAL, SOFT, TOOL categories)
- Synonym expansion for keyword matching
- Implied skill detection for advisory recommendations

#### 2. Match Scoring Algorithm
**Description:** Weighted scoring system that computes match scores based on source type (WorkHistory, Project, Skill, Education, Training), proficiency level, and match quality.

**Why it's useful:** Provides quantified match scores (0-100) that help users understand how well their profile fits a job.

**Complexity:** Medium

| Source | Weight | Rationale |
|--------|--------|-----------|
| WorkHistory | 1.0 | Most authoritative |
| Project | 0.8 | Strong evidence |
| Skill | 0.5 | Self-reported |
| Education | 0.3 | Background |
| Training | 0.3 | Supplementary |

#### 3. Priority Recommendation Algorithm
**Description:** Ranks missing keywords by business importance using a multi-factor scoring system (gapSeverity, scoreImpact, actionability, frequency).

**Why it's useful:** Helps users focus on the most impactful gaps to address in their resume.

**Complexity:** Medium

- High priority (40-95): Direct missing keywords
- Medium priority (25-39): Phrase gaps
- Low priority (0-24): Implied recommendations

#### 4. Resume-Job Tailoring Integration
**Description:** System that integrates job analysis with resume building, allowing users to tailor their resumes based on missing keywords and suggestions.

**Why it's useful:** Streamlines the process of customizing resumes for specific job applications.

**Complexity:** High

---

### Data Management Features

#### 5. Interview Round Management
**Description:** Full CRUD operations for tracking interview rounds with nested routes under applications.

**Why it's useful:** Enables users to track each stage of the interview process with dates, interviewers, notes, and outcomes.

**Complexity:** Medium

- Interview types: PHONE, VIDEO, ONSITE, TECHNICAL, BEHAVIORAL, PANEL
- Outcomes: PASSED, FAILED, WITHDRAWN
- Auto-assign round numbers (max + 1)
- Soft delete with cascade

#### 6. Application Management (Kanban)
**Description:** Full CRUD for job applications with stage tracking (APPLIED, INTERVIEW, OFFER, REJECTED, GHOSTED).

**Why it's useful:** Core feature for tracking job search progress.

**Complexity:** Medium

- Nested routes under applications
- Stage-based organization
- Soft delete support

#### 7. Resume Management with Styling
**Description:** CRUD operations for resumes with template, theme color, and font family persistence.

**Why it's useful:** Allows users to create and manage multiple resume versions with different styling.

**Complexity:** Medium

- Template selection (classic, modern, minimal)
- Theme color customization
- Font family selection
- Prisma relation with Application (onDelete: SetNull)

#### 8. Job Saved Description Storage
**Description:** Storage and retrieval of job descriptions for analysis.

**Why it's useful:** Enables repeated analysis of job postings without re-entering data.

**Complexity:** Low

---

### API & Integration Features

#### 9. REST API Endpoints
**Description:** Well-defined REST endpoints with JWT authentication.

**Why it's useful:** Provides secure, documented API for all client operations.

**Complexity:** Low

| Endpoint | Method | Description |
|----------|--------|-------------|
| /jobs/:id/analysis | GET | Fetch job analysis |
| /parser/analyze | POST | Trigger job analysis |
| /applications | GET/POST | List/create applications |
| /applications/:id/interviews | GET/POST | Interview rounds |
| /resumes | GET/POST/PUT/DELETE | Resume CRUD |

#### 10. Shared Schema Validation
**Description:** Zod-based schema validation shared between client and server.

**Why it's useful:** Ensures type consistency and validation across the full stack.

**Complexity:** Low

---

## Frontend Features

### Job Analysis Features

#### 11. Job Analysis View
**Description:** React component that displays job analysis results including match score, matched keywords, missing keywords, and suggestions.

**Why it's useful:** Provides visual representation of how well a user's profile matches job requirements.

**Complexity:** Medium

- Match score gauge display
- Keyword breakdown by category
- Priority recommendations display

#### 12. Analysis Hook (useSharedJobAnalysis)
**Description:** Canonical React hook that provides normalized analysis state with loading, error, and empty states.

**Why it's useful:** Provides consistent data fetching pattern across all analysis-consuming components.

**Complexity:** Low

- Five explicit states: loading, refreshing, empty, error, success
- RTK Query integration
- skipToken pattern for conditional queries

#### 13. Tailoring Panel
**Description:** UI component that enables users to incorporate matched/missing keywords into their resume.

**Why it's useful:** Provides interactive resume customization based on job analysis.

**Complexity:** High

---

### Application Management Features

#### 14. Kanban Board
**Description:** Drag-and-drop Kanban board for visualizing applications across five stages using @dnd-kit.

**Why it's useful:** Intuitive visual representation of job search pipeline.

**Complexity:** High

- Five columns: APPLIED, INTERVIEW, OFFER, REJECTED, GHOSTED
- Drag-drop between stages
- Optimistic UI updates

#### 15. Application List View
**Description:** Tabular view of applications as alternative to Kanban.

**Why it's useful:** Provides compact overview of all applications.

**Complexity:** Low

#### 16. Application Form
**Description:** Create/edit dialog for job applications.

**Why it's useful:** Standard CRUD interface for managing applications.

**Complexity:** Low

---

### Search & Filter Features

#### 17. Search & Filter Bar
**Description:** Client-side search and filtering for applications.

**Why it's useful:** Helps users quickly find specific applications.

**Complexity:** Low

- Search by job title
- Search by company name
- Filter by stage (APPLIED, INTERVIEW, OFFER, REJECTED, GHOSTED)
- Works in both Kanban and List views

---

### Dashboard & Analytics Features

#### 18. Stats Dashboard
**Description:** Metrics display showing key job search statistics.

**Why it's useful:** Provides at-a-glance view of job search progress.

**Complexity:** Low

- Total application count
- Response rate percentage
- Interview count
- Offer count
- Card-based layout with MUI Grid

---

### Resume Building Features

#### 19. Resume Builder
**Description:** Multi-section resume editor with work history, projects, skills, education, and training sections.

**Why it's useful:** Core feature for creating and editing resumes.

**Complexity:** High

- Section-based editing
- Bullet point management
- Section reordering (future)

#### 20. Resume Preview
**Description:** Real-time preview of resume as it's being edited.

**Why it's useful:** Allows users to see how their resume will look.

**Complexity:** Medium

---

### Template & Export Features

#### 21. Template Library
**Description:** Registry-based template system with multiple template options.

**Why it's useful:** Enables users to choose different visual styles for their resumes while maintaining ATS compatibility.

**Complexity:** High

- Template registry architecture
- Three templates: Classic, Modern, Minimal
- Single-column ATS-friendly layouts
- Shared component library

#### 22. PDF Generation & Export
**Description:** PDF generation using @react-pdf/renderer with react-pdf-tailwind styling.

**Why it's useful:** Generates downloadable resume PDFs.

**Complexity:** High

- react-pdf-tailwind integration
- Dynamic theme color support
- Font family selection
- ATS-compliant layouts

---

## Priority Suggestions

### Must Have (Core Features)

| Feature | Category | Rationale |
|---------|----------|-----------|
| Job Description Parser | Backend | Core analysis capability |
| Match Scoring | Backend | Key value proposition |
| Kanban Board | Frontend | Primary application tracking |
| Resume Builder | Frontend | Core resume management |
| REST API | Backend | Foundation for all features |

### Nice to Have (Enhanced Features)

| Feature | Category | Rationale |
|---------|----------|-----------|
| Priority Recommendations | Backend | Improves user guidance |
| Stats Dashboard | Frontend | Useful analytics |
| Template Library | Frontend | Enhanced customization |
| Search & Filter | Frontend | Improved usability |

### Future (Advanced Features)

| Feature | Category | Rationale |
|---------|----------|-----------|
| Advanced PDF Templates | Frontend | Visual differentiation |
| Interview Tracking | Backend/Frontend | Extended pipeline management |
| Public Sharing | Backend/Frontend | Resume hosting |

---

## Integration Opportunities

The following features require coordination between backend and frontend:

### 1. Job Analysis Pipeline
**Backend:** Parser engine, scoring algorithm, priority algorithm
**Frontend:** Analysis view, tailoring panel, useSharedJobAnalysis hook

**Integration:** Complete flow from job description input through analysis display to resume tailoring

### 2. Application Tracking System
**Backend:** Application CRUD, Interview management
**Frontend:** Kanban board, List view, Stats dashboard, Search & filter

**Integration:** Full pipeline from application entry through interview tracking to offer management

### 3. Resume Management System
**Backend:** Resume CRUD, Template/styling persistence
**Frontend:** Resume builder, Preview, Template library, PDF export

**Integration:** End-to-end resume creation, customization, and export

### 4. Template System
**Backend:** Template configuration storage
**Frontend:** Template registry, Template selector, PDF rendering

**Integration:** Template selection through PDF generation

---

## Technical Architecture Summary

### Backend Stack
- **Framework:** NestJS 11
- **Database:** PostgreSQL with Prisma 6
- **Authentication:** JWT with Passport
- **NLP:** wink-nlp for text processing
- **Validation:** Zod + class-validator

### Frontend Stack
- **Framework:** React 19 with TypeScript
- **Routing:** React Router 7
- **State:** Redux Toolkit + RTK Query
- **UI Library:** Material UI 7
- **Drag & Drop:** @dnd-kit
- **PDF:** @react-pdf/renderer + react-pdf-tailwind
- **Testing:** Vitest

---

## Notes

- All features follow the existing project patterns documented in the research files
- Priority recommendations are based on core value proposition and user impact
- Integration opportunities highlight areas requiring coordinated backend/frontend development
- Complexity estimates consider implementation effort and testing requirements
