# Roadmap: Resume Hub

## Overview

Resume Hub helps tech job seekers create tailored resumes faster through a bullet library system, JD parsing for keyword matching, and application tracking. The roadmap splits v1 into Validation (testing demand) and MVP Core (building the product).

## Phases

### Phase 0: Validation

**Goal:** Validate problem/solution with real users before building MVP

**Dependencies:** None (first phase)

**Requirements:** VAL-01, VAL-02, VAL-03, VAL-04

**Success Criteria:**

1. User sees landing page with clear value proposition about resume tailoring
2. User can enter email address in capture form
3. User answers 3 questions: role seeking, volume of applications, current tool
4. System stores email with metadata (role, volume, tool, timestamp) for follow-up

**Plans:** 1 plan

Plans:
- [ ] 00-validation-01-PLAN.md — Landing page with email capture form

---

### Phase 00.1: Stack Migration (INSERTED)

**Goal:** Migrate from Next.js to Vite + React (client) and NestJS + Prisma (server)

**Dependencies:** Phase 0 complete

**Success Criteria:**

1. Remove Next.js setup from project root
2. Create `client/` folder with Vite + TypeScript + React
3. Create `server/` folder with NestJS + Prisma
4. Set up database connection with Prisma
5. Verify empty shells build and run

**Plans:** 5 plans

Plans:
- [x] 00.1-validation-01-PLAN.md — Create empty client and server shells
- [x] 00.1-validation-02-PLAN.md — Move Prisma schema to server and set up database connection
- [x] 00.1-validation-03-PLAN.md — Create leads API endpoint in NestJS server
- [x] 00.1-validation-04-PLAN.md — Migrate React components from Next.js to Vite client
- [x] 00.1-validation-05-PLAN.md — Clean up old Next.js files and finalize migration

### Phase 1.1: Auth & Bullet Library

**Goal:** User authentication system and bullet library management

**Dependencies:** Phase 0 complete

**Requirements:**
- Authentication: AUTH-01, AUTH-02, AUTH-03, AUTH-04
- Bullet Library: BULL-01, BULL-02, BULL-03, BULL-04, BULL-05, BULL-06, BULL-07

**Success Criteria:**

1. User can sign up with email/password, log in, log out, and stay logged in across browser refresh
2. User can create, edit, delete bullets with tags (tech, domain, impact, seniority) and strength ratings (1-5)
3. User can view bullet library, filter by tags

**Plans:** 4 plans

Plans:
- [ ] 01.1-01-PLAN.md — Prisma schema + User model
- [ ] 01.1-02-PLAN.md — Client auth UI
- [ ] 01.1-03-PLAN.md — Server auth endpoints
- [ ] 01.1-04-PLAN.md — Bullet library CRUD

---

### Phase 1.2: Job Capture & JD Parser

**Goal:** Capture job descriptions and parse them for keyword matching

**Dependencies:** Phase 1.1 complete

**Requirements:**
- Guided Bullet Intake: INTA-01, INTA-02, INTA-03, INTA-04
- Job Capture: JOBC-01, JOBC-02, JOBC-03, JOBC-04, JOBC-05, JOBC-06
- JD Parser: JDP-01, JDP-02, JDP-03, JDP-04

**Success Criteria:**

1. User can paste job descriptions, save metadata (company, title, location, remote status, link, date found), and view job list
2. User can create bullets from templates with structured fields (action, result, metrics), preview, and save
3. System extracts keywords from JD, identifies responsibilities, shows coverage score against bullet library, highlights missing keywords

**Plans:** 4 plans

Plans:
- [x] 01.2-01-PLAN.md — Server jobs module
- [x] 01.2-02-PLAN.md — Client jobs UI
- [x] 01.2-03-PLAN.md — Guided bullet intake
- [x] 01.2-04-PLAN.md — JD parser

---

### Phase 1.3: Resume Assembly & Tracker

**Goal:** Assemble resumes and track applications

**Dependencies:** Phase 1.2 complete

**Requirements:**
- Resume Assembler: RESM-01, RESM-02, RESM-03, RESM-04, RESM-05, RESM-06
- Application Tracker: TRACK-01, TRACK-02, TRACK-03, TRACK-04, TRACK-05, TRACK-06

**Success Criteria:**

1. User can view recommended bullets for a job, select bullets, reorder via drag/drop, reorder sections, preview, and export to PDF
2. User can add applications linked to job and resume, set stage (applied through offer/reject/ghost), add notes and dates, view kanban and list views

**Plans:** 3/3 plans complete

Plans:
- [x] 01.3-01-PLAN.md — Resume assembler with PDF export
- [x] 01.3-02-PLAN.md — Application tracker kanban
- [x] 01.3-03-PLAN.md — Verification gaps closure

---

### Phase 1.4: Testing

**Goal:** Unit and integration tests for all Phase 1.1-1.3 features

**Dependencies:** Phase 1.3 complete

**Requirements:**
- Server: Jest unit tests for all services
- Client: Vitest + RTL unit tests for services, hooks, components
- Integration: API flow tests

**Success Criteria:**

1. Server auth and bullets services have >80% test coverage
2. Client auth service, hooks, and components have tests
3. All critical user flows have integration test coverage

**Plans:** 4 plans

Plans:
- [x] 01.4-01-PLAN.md — Client Vitest setup + Auth tests
- [x] 01.4-02-PLAN.md — Jest setup + Server auth/bullets tests
- [ ] 01.4-03-PLAN.md — Jobs and JD Parser tests
- [ ] 01.4-04-PLAN.md — Resume and Tracker tests

---

## Progress

| Phase | Goal | Requirements | Status |
|-------|------|--------------|--------|
| 0 - Validation | Validate problem/solution | 4 | ✓ Complete |
| 00.1 - Stack Migration | Migrate from Next.js to Vite + NestJS | 5 | ✓ Complete |
| 1.1 - Auth & Bullet Library | Auth + Bullet CRUD & filtering | 11 | ✓ Complete |
| 1.2 - Job Capture & JD Parser | Jobs + JD parsing + guided intake | 14 | ✓ Complete |
| 1.3 - Resume & Tracker | Resume assembly + application tracking | Complete    | 2026-02-25 |
| 1.4 - Testing | Unit + integration tests | 16 | 2/4 Complete |

## Coverage

- v1 requirements: 45 total
- Mapped to phases: 45
- Unmapped: 0

---

*Roadmap created: 2026-02-22*
