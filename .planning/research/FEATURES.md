# Feature Research: Interview Tracking (v3.4)

**Domain:** Interview Round Tracking within Job Application Tracking
**Researched:** 2026-03-09
**Confidence:** MEDIUM (Web search had API limitations; used domain knowledge of ATS patterns and existing v3.3 research)

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist once an application reaches "Interview" stage. Missing these = user cannot track their interview progress.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| **Multiple rounds per application** | Most jobs have 2-5 interview rounds; users need to track each | LOW | Rounds should be ordered (Round 1, 2, 3...) |
| **Interview type/category** | Phone screen, technical, behavioral, onsite all feel different | LOW | Enum: PHONE, VIDEO, ONSITE, TECHNICAL, BEHAVIORAL, PANEL |
| **Interviewer contact info** | Users want to remember who they met with | LOW | Name required, email optional |
| **Scheduled date/time** | Users need to remember when interviews occur | LOW | Date picker with time |
| **Interview notes** | Users want to record what was asked, how it went | LOW | Rich text not needed; plain text sufficient |
| **Round outcome** | Critical for tracking progress through pipeline | LOW | Enum: PENDING, PASSED, FAILED, WITHDRAWN |
| **View all rounds in timeline** | Users want to see interview history at a glance | MEDIUM | Chronological list on application detail |
| **Add new interview round** | Core action when scheduling | LOW | Form accessible from application detail |
| **Edit/delete rounds** | Users make mistakes or need to update outcomes | LOW | Standard CRUD operations |

### Differentiators (Competitive Advantage)

Features that add value beyond basic tracking. Not required, but improve user experience.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| **Interview prep notes/tips** | Help users prepare for specific interview types | MEDIUM | Template suggestions per interview type |
| **Interview duration tracking** | Users want to know expected length | LOW | Optional field, display in UI |
| **Round-over-round progression** | Shows if user advancing through stages | LOW | Visual indicator of progression |
| **Interview-to-offer conversion** | Key metric: how often do interviews become offers? | MEDIUM | Extends existing stats dashboard |
| **Auto-advance stage on pass** | When round passed, prompt or auto-move to next stage | LOW | Nice UX, reduces friction |
| **Interview count per application** | Quick view of how many interviews per job | LOW | Display on application card/header |
| **Email reminders for upcoming** | Help users not miss scheduled interviews | MEDIUM | Future milestone (not v3.4) |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| **Interviewer ratings/feedback** | Users want to track how interviewers perceived them | Subjective, creates anxiety, hard to act on | Keep notes only; let user form own conclusions |
| **Calendar integration (Google/Outlook)** | Sync with calendar | OAuth complexity, token management, privacy | Keep it simple; manual entry is fine |
| **Video conferencing links** | Store Zoom/Meet links | Links change, multiple per round | Let users store in notes field |
| **Interview scoring rubric** | Standardize evaluation | Adds complexity, overkill for job seeker | Keep it flexible |
| **Interviewer contact database** | Build network | Out of scope; too HR-focused | Defer to future milestone |
| **Group interviews as single round** | Panel interviews | Data model complexity; ambiguous outcome | Treat each interviewer meeting as separate round or allow multiple in one round |

## Feature Dependencies

```
[Interview Rounds CRUD]
    └──requires──> [Interview Model in Database]
                       └──requires──> [Application Entity (exists)]

[Application Detail View]
    └──requires──> [Interview List Component]
                       └──requires──> [Interview Rounds CRUD]

[Stats Dashboard Enhancement]
    └──requires──> [Interview Count per Application]
    └──requires──> [Outcome Tracking]

[Add Interview Round Flow]
    └──requires──> [Application must be in INTERVIEW stage or auto-advance]
```

### Dependency Notes

- **Interview model requires Application:** Each interview belongs to an application. The Application entity already exists in the schema.
- **Application stage INTERVIEW exists:** The ApplicationStage enum already has INTERVIEW - no changes needed to stages.
- **Interview list enhances application detail:** The detail view needs to show interview timeline when application is in INTERVIEW stage.
- **Outcome tracking enables stats:** To show interview-to-offer conversion, need outcome per round.

## MVP Definition

### Launch With (v3.4)

Core functionality - track interviews for applications in INTERVIEW stage.

- [ ] **Interview model/schema** — Database model with applicationId, roundNumber, type, interviewerName, interviewerEmail, scheduledAt, notes, outcome
- [ ] **API endpoints** — CRUD for interviews (GET list, POST create, PUT update, DELETE)
- [ ] **Application detail integration** — Show interview timeline when viewing application
- [ ] **Add interview form** — Modal or inline form to add new round
- [ ] **Edit/delete interviews** — Update outcome, notes, or remove rounds
- [ ] **Round ordering** — Automatically number rounds (1, 2, 3...)
- [ ] **Outcome display** — Visual indicator of pending/passed/failed

### Add After Core Works (v3.4.x)

Features to add once interview tracking is stable.

- [ ] **Interview count on application card** — Show "2/3 interviews" on Kanban/list
- [ ] **Interview-to-offer stats** — Extension to stats dashboard
- [ ] **Interview type icons** — Visual distinction by type
- [ ] **Filter applications by interview stage** — Filter to show apps with pending interviews

### Future Consideration (v4.0+)

Features to defer until product-market fit is established.

- [ ] **Email/SMS reminders** — Notification system for upcoming interviews
- [ ] **Calendar integration** — Google Calendar, Outlook sync
- [ ] **Interview prep suggestions** — Tips based on interview type
- [ ] **Interviewer contact management** — Reusable interviewer database
- [ ] **Interview duration templates** — Default lengths per type

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Interview model/schema | HIGH (foundation) | LOW | P1 |
| API CRUD endpoints | HIGH (foundation) | LOW | P1 |
| Add interview form | HIGH (core action) | LOW | P1 |
| View interview timeline | HIGH (core visibility) | MEDIUM | P1 |
| Edit/delete rounds | MEDIUM (corrections) | LOW | P1 |
| Round numbering | LOW (auto-logic) | LOW | P1 |
| Outcome tracking | HIGH (core metric) | LOW | P1 |
| Interview count on cards | MEDIUM (quick view) | LOW | P2 |
| Outcome display (visual) | MEDIUM (UX) | LOW | P2 |
| Interview-to-offer stats | MEDIUM (dashboard) | MEDIUM | P2 |
| Interview type icons | LOW (nice-to-have) | LOW | P3 |

**Priority key:**
- P1: Must have for v3.4 launch
- P2: Should have, add when possible
- P3: Nice to have, defer to future

## Competitor Feature Analysis

| Feature | Greenhouse | Lever | Huntr | Our Approach |
|---------|------------|-------|-------|--------------|
| Multiple rounds | Yes | Yes | Yes | Track each round with roundNumber |
| Interview types | Yes, customizable | Yes, customizable | Yes, fixed set | Fixed types: PHONE, VIDEO, ONSITE, TECHNICAL, BEHAVIORAL |
| Interviewer info | Yes, full CRM | Yes, full CRM | Yes, basic | Name + email only (keep simple) |
| Notes | Yes, rich | Yes, rich | Yes, basic | Plain text (sufficient) |
| Outcome tracking | Yes | Yes | Yes | PENDING, PASSED, FAILED, WITHDRAWN |
| Timeline view | Yes | Yes | Yes | Chronological list on application detail |
| Stats integration | Yes, extensive | Yes, extensive | Basic | Interview-to-offer conversion |
| Calendar sync | Yes | Yes | No | Defer (too complex) |

**Key insight:** Leading ATS tools treat interviews as first-class entities tied to applications. They emphasize:
1. Clear round progression (Round 1 > Round 2 > Final)
2. Outcome tracking at each stage
3. Interviewer contact for follow-ups
4. Notes for reflection

Our approach: Match core ATS patterns while keeping fixed types and simple notes. No calendar sync or CRM features in v3.4.

## Data Model Suggestion

Based on existing schema and v3.4 requirements:

```prisma
model Interview {
  id              String         @id @default(cuid())
  applicationId   String
  application     Application    @relation(fields: [applicationId], references: [id], onDelete: Cascade)
  roundNumber     Int            // 1, 2, 3...
  type            InterviewType  // PHONE, VIDEO, ONSITE, TECHNICAL, BEHAVIORAL, PANEL
  interviewerName String?
  interviewerEmail String?
  scheduledAt     DateTime?
  durationMinutes Int?           // Optional, for reference
  notes           String?        @db.Text
  outcome         InterviewOutcome @default(PENDING)
  createdAt       DateTime       @default(now())
  updatedAt       DateTime       @updatedAt

  @@index([applicationId])
}

enum InterviewType {
  PHONE
  VIDEO
  ONSITE
  TECHNICAL
  BEHAVIORAL
  PANEL
}

enum InterviewOutcome {
  PENDING
  PASSED
  FAILED
  WITHDRAWN
}
```

**Note:** Application already has INTERVIEW stage. No changes needed to ApplicationStage enum.

## Sources

- Greenhouse product analysis (ATS industry leader)
- Lever product analysis (ATS industry leader)
- Huntr.dev product analysis (job seeker focused competitor)
- v3.3 Applications Refresh research (existing feature context)
- General ATS best practices

---

*Feature research for: Interview Tracking (v3.4)*
*Researched: 2026-03-09*
