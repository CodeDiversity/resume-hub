# Resume Hub

## Summary
A comprehensive resume building and job application tracking app for developers. Helps devs manage their work history, build tailored resumes, track applications, and analyze job descriptions for keyword matching.

## Problem
Developers need to:
- Track multiple job applications across different stages
- Build and customize resumes for specific jobs
- Understand how their skills match job requirements
- Manage bullet points and achievements across multiple roles

## Target User
Software developers and engineers actively job hunting or maintaining their professional documents.

## Core Flow
1. User creates account and adds work history, projects, skills, education
2. User creates a resume from their profile data
3. User pastes a job description to analyze match score
4. User tailors resume content based on missing keywords
5. User exports resume as PDF and tracks application in Kanban

## Stack
- **Frontend:** React 19, Redux Toolkit, Material UI 7, React Router 7
- **Backend:** NestJS 11, PostgreSQL, Prisma 6
- **Authentication:** JWT with Passport
- **NLP:** wink-nlp for job description parsing
- **PDF:** @react-pdf/renderer + react-pdf-tailwind
- **Testing:** Vitest

## Success Criteria
- [x] v1.0 features fully functional and tested
- [x] v3.10 AI Feature Flag system implemented
- [x] Users can build resumes from profile data
- [x] Users can analyze job descriptions for keyword matching
- [x] Users can track applications in Kanban board
- [x] Users can export resumes as PDF
- [x] AI features work behind feature flag with graceful degradation

## Constraints
- Single-user focus (no team features)
- Email/password auth (no OAuth for v1)
- PostgreSQL database required

## Key Decisions

| Decision | Rationale | Status |
|----------|-----------|--------|
| React 19 + Vite | Modern React with fast dev experience | Decided |
| Redux Toolkit | Centralized state management | Decided |
| NestJS backend | Scalable Node.js framework | Decided |
| wink-nlp for parsing | Lightweight NLP for keyword extraction | Decided |
| @react-pdf/renderer | Type-safe PDF generation | Decided |
| MUI component library | Consistent Material Design UI | Decided |
| Kanban for applications | Visual pipeline management | Decided |

---

*Created by PM Assistant. Edit freely — you own this document.*
