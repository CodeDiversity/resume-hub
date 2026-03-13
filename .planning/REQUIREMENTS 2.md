# Requirements: Resume Hub

**Defined:** 2026-03-09
**Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## v3.4 Requirements

Requirements for v3.4 Interview Tracking milestone.

### Interview Data Model

- [x] **INTM-01**: User can view interview rounds for an application in the Interview stage
- [x] **INTM-02**: Each interview round has a round number (1, 2, 3...)
- [x] **INTM-03**: Interview rounds are ordered chronologically (newest first)
- [x] **INTM-04**: Interviewer name field (required) to track who conducted the interview
- [x] **INTM-05**: Interviewer email field (optional) for follow-up
- [x] **INTM-06**: Interview type enum: PHONE, VIDEO, ONSITE, TECHNICAL, BEHAVIORAL, PANEL
- [x] **INTM-07**: Scheduled date/time field with date picker
- [x] **INTM-08**: Notes field (optional) for recording interview details
- [x] **INTM-09**: Outcome enum: PENDING, PASSED, FAILED, WITHDRAWN (default: PENDING)

### Interview CRUD

- [x] **INTCRUD-01**: User can add a new interview round to an application
- [x] **INTCRUD-02**: User can edit an existing interview round (type, interviewer, date, notes, outcome)
- [x] **INTCRUD-03**: User can delete an interview round
- [x] **INTCRUD-04**: User can view all interview rounds in a timeline/list view on application detail
- [x] **INTCRUD-05**: Round number auto-increments (next round = max existing + 1)

### Interview Indicators

- [ ] **IND-01**: Application card shows interview count (e.g., "2 rounds") when in Interview stage
- [ ] **IND-02**: Outcome badges display on interview rounds (Pending: yellow, Passed: green, Failed: red)
- [ ] **IND-03**: Visual distinction between interview types (icon or label)

### Interview Stats

- [ ] **INSTATS-01**: Stats dashboard shows total interviews conducted
- [ ] **INSTATS-02**: Stats dashboard shows interview-to-offer conversion rate (interviews passed / total completed)
- [ ] **INSTATS-03**: Stats dashboard shows breakdown by outcome (pending, passed, failed, withdrawn)

## Out of Scope

| Feature | Reason |
|---------|--------|
| Calendar integration | Too complex, OAuth management; manual entry sufficient |
| Email/SMS reminders | Defer to future milestone |
| Interviewer contact database | Out of scope, HR-focused |
| Video conferencing links storage | Store in notes instead |
| Rich text notes | Plain text sufficient |
| Interviewer ratings/feedback | Subjective, creates anxiety |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| INTM-01 | Phase 65 | Complete |
| INTM-02 | Phase 65 | Complete |
| INTM-03 | Phase 65 | Complete |
| INTM-04 | Phase 65 | Complete |
| INTM-05 | Phase 65 | Complete |
| INTM-06 | Phase 65 | Complete |
| INTM-07 | Phase 65 | Complete |
| INTM-08 | Phase 65 | Complete |
| INTM-09 | Phase 65 | Complete |
| INTCRUD-01 | Phase 65 | Complete |
| INTCRUD-02 | Phase 65 | Complete |
| INTCRUD-03 | Phase 65 | Complete |
| INTCRUD-04 | Phase 66 | Complete |
| INTCRUD-05 | Phase 65 | Complete |
| IND-01 | Phase 67 | Pending |
| IND-02 | Phase 67 | Pending |
| IND-03 | Phase 67 | Pending |
| INSTATS-01 | Phase 68 | Pending |
| INSTATS-02 | Phase 68 | Pending |
| INSTATS-03 | Phase 68 | Pending |

**Coverage:**
- v3.4 requirements: 20 total
- Mapped to phases: 20
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-09*
*Last updated: 2026-03-09 after roadmap created*
