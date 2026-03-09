# Pitfalls Research: Interview Tracking (v3.4)

**Domain:** Adding Interview Tracking to Existing Job Application Tracker
**Researched:** 2026-03-09
**Confidence:** HIGH

## Executive Summary

Adding interview tracking to an existing application system requires careful attention to data modeling, cascade deletes, round numbering, and business logic integration. The most critical pitfalls involve creating a separate Interview model (not embedding in Application), handling cascade deletes properly, tracking round numbers, and integrating interview outcomes with application stage transitions.

---

## Critical Pitfalls

### Pitfall 1: Embedding Interview Data in Application Instead of Separate Model

**What goes wrong:**
Adding interview fields (interviewer, date, type, notes, outcome) directly to the Application model. When companies have multiple rounds (phone screen, technical, onsite), the Application table becomes cluttered with nullable fields or requires schema changes for each new round type.

**Why it happens:**
Developers take the path of least resistance. Adding columns to existing tables seems simpler than creating new models. The existing Application has just one "INTERVIEW" stage, so it feels like interviews are a property of the application.

**How to avoid:**
Create a separate Interview model with a one-to-many relationship to Application. This allows unlimited interview rounds per application without schema changes.

```prisma
// CORRECT: Separate model
model Application {
  id        String    @id @default(cuid())
  stage     ApplicationStage
  interviews Interview[]
}

model Interview {
  id           String         @id @default(cuid())
  applicationId String
  application  Application    @relation(fields: [applicationId], references: [id], onDelete: Cascade)
  roundNumber  Int
  type         InterviewType
  interviewerName String?
  interviewerEmail String?
  scheduledAt  DateTime?
  notes        String?       @db.Text
  outcome      InterviewOutcome?
}
```

**Warning signs:**
- You find yourself adding "interview2Date", "interview2Type" fields
- Queries require multiple LEFT JOINs for the same table
- Application model has >20 nullable interview-related fields

**Phase to address:**
Requirements phase — define the data model before implementation starts.

---

### Pitfall 2: Forgetting Cascade Delete for Interview Records

**What goes wrong:**
Deleting an Application leaves orphaned Interview records. This causes data inconsistency, potential foreign key errors on re-creation, and leaked storage in production.

**Why it happens:**
Prisma defaults vary. Developers often test delete flows with empty applications or forget to explicitly define cascade behavior.

**How to avoid:**
Always define `onDelete: Cascade` for the Interview-to-Application relationship:

```prisma
model Interview {
  applicationId String
  application   Application @relation(fields: [applicationId], references: [id], onDelete: Cascade)
}
```

Also verify in integration tests: delete an application with 3 interviews, verify no orphaned records remain.

**Warning signs:**
- Application delete tests pass but never check related records
- Database has `application_id` values in interview table that don't exist in application table

**Phase to address:**
Implementation phase — database schema and integration tests.

---

### Pitfall 3: Not Tracking Round Numbers Properly

**What goes wrong:**
Interviews are added without sequence context. Users cannot tell if an interview is round 1, round 2, or round 4. This breaks chronological understanding and makes it impossible to answer "how many interviews have I done with this company?"

**Why it happens:**
The rush to add features skips ordinal tracking. Round numbers seem implicit when entering data but become critical for reporting and UX.

**How to avoid:**
Add explicit `roundNumber` field to Interview model and auto-increment based on existing rounds:

```typescript
async createInterview(applicationId: string, data: CreateInterviewDto) {
  const lastRound = await this.prisma.interview.findFirst({
    where: { applicationId },
    orderBy: { roundNumber: 'desc' }
  });
  const nextRound = (lastRound?.roundNumber ?? 0) + 1;

  return this.prisma.interview.create({
    data: { ...data, roundNumber: nextRound, applicationId }
  });
}
```

Allow manual override for edge cases (rescheduled interviews, combined rounds).

**Warning signs:**
- Interview list shows no round indication
- Users ask "which round was this?" in UI
- Reports can't aggregate by round number

**Phase to address:**
Requirements phase — specify round tracking; Implementation phase — verify round auto-increment.

---

### Pitfall 4: Breaking Application Stage Transitions with Interview Outcomes

**What goes wrong:**
Interview outcome (passed/failed) doesn't automatically update the Application stage. User has INTERVIEW stage but all interviews show "failed" outcome, creating inconsistent state. Alternatively, updating stage manually is error-prone.

**Why it happens:**
Interview and Application are separate concerns in the data model, but they have business logic dependencies. Implementing CRUD without business rules creates silent data corruption.

**How to avoid:**
Define business rules and implement in service layer:

```typescript
// When all interviews failed → auto-update to REJECTED
// When any interview passed → auto-update to next stage
// When offer received → update to OFFER
async updateInterviewOutcome(interviewId: string, outcome: InterviewOutcome) {
  const interview = await this.prisma.interview.update({
    where: { id: interviewId },
    data: { outcome }
  });

  // Check all interviews for this application
  const allInterviews = await this.prisma.interview.findMany({
    where: { applicationId: interview.applicationId }
  });

  const hasPending = allInterviews.some(i => i.outcome === 'PENDING');
  const allFailed = allInterviews.every(i => i.outcome === 'FAILED');
  const hasPassed = allInterviews.some(i => i.outcome === 'PASSED');

  if (!hasPending && allFailed) {
    await this.prisma.application.update({
      where: { id: interview.applicationId },
      data: { stage: 'REJECTED' }
    });
  }
}
```

**Warning signs:**
- Application shows INTERVIEW stage but all interviews marked FAILED
- Manual stage updates are required (user complaint or bug report)
- No logic connects interview outcomes to application state

**Phase to address:**
Implementation phase — business logic implementation and integration tests.

---

### Pitfall 5: Not Handling Interview-to-Application Date Consistency

**What goes wrong:**
Interview scheduled date is stored but doesn't update application "last contact" or "respondedAt" fields. This breaks activity tracking and stats: "time since last contact" calculations become inaccurate.

**Why it happens:**
Interview scheduling is treated as standalone data. The Application model has `respondedAt` but it's not synchronized with interview events.

**How to avoid:**
When creating or updating an interview, sync relevant timestamps to Application:

```typescript
async scheduleInterview(applicationId: string, data: CreateInterviewDto) {
  const interview = await this.prisma.interview.create({
    data: { ...data, applicationId }
  });

  // Update application activity timestamp
  await this.prisma.application.update({
    where: { id: applicationId },
    data: { updatedAt: new Date() } // or a dedicated lastContactAt field
  });

  return interview;
}
```

Consider adding a `lastContactAt` field that auto-updates on any interview activity.

**Warning signs:**
- Stats show "days since contact" that doesn't match actual interview dates
- Activity timeline requires manual reconciliation
- Application updatedAt doesn't reflect interview additions

**Phase to address:**
Implementation phase — ensure interview operations update application timestamps.

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Using JSON for interview notes | Flexible schema, no migrations | Can't query/query is slow, no type safety | Never — use proper text field |
| Storing interviewer as string instead of separate Contact model | Simpler schema now | Can't deduplicate, can't track interviewer history | In MVP only, plan migration |
| Skipping interview order field | One less field to manage | Chronology becomes ambiguous | Never — essential for multi-round |
| Not adding indexes on applicationId | Faster initial write | Queries slow dramatically at scale | Never |
| Hardcoding round types (phone, video, onsite) | Simple enum | Adding new types requires code change | Acceptable for v1 with roadmap for dynamic types |

---

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Calendar sync (Google/Outlook) | Not handling two-way sync conflicts | Store local copy, sync as overlay, conflict resolution UI |
| Email reminders | Storing reminder state in client | Server-side job with email service, handle failures gracefully |
| Stats dashboard | Counting interviews without filtering by outcome | Separate "total interviews" from "successful interviews" metrics |
| Application detail view | Not eager loading interviews | Use Prisma `include` when fetching application |

---

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| N+1 queries for interviews | Loading 50 applications triggers 50+ queries | Use Prisma `include` or `fetchMany` with relation loading | At 100+ applications |
| Missing composite index | Slow query when filtering by user and date | Add index on (userId, scheduledAt) | At 10K records |
| Loading all interviews for stats | Memory pressure on dashboard | Aggregate in database with COUNT, GROUP BY | At 1K interviews |

---

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Interviewer email stored without encryption | PII leak if database compromised | Encrypt sensitive fields or use field-level encryption |
| Sharing interview notes via public resume | Confidential company info exposed | Never include interview details in public data export |
| Allowing access to other users' interviews | Data breach between tenants | Row-level auth: verify userId matches session |

---

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| No way to reorder interviews if entered out of order | Chronology confusion | Allow drag-to-reorder or edit round number |
| Interview outcome required but user hasn't heard back | Forced incorrect data | Allow "pending" outcome state |
| Can't add interview without all fields | Friction when partial info known | Make interviewer, notes optional; require date, type, round |
| Deleting application doesn't warn about interview data loss | Accidental data loss | Confirmation dialog showing interview count to be deleted |
| No chronological sort for interviews | Newest interviews appear at bottom | Default sort by scheduledAt descending, then roundNumber |

---

## "Looks Done But Isn't" Checklist

- [ ] **Interview creation:** Often missing round number auto-increment — verify with test adding 3 interviews
- [ ] **Application deletion:** Often missing cascade delete verification — check database for orphans
- [ ] **Stage sync:** Often missing interview outcome → application stage logic — verify FAILED outcome updates stage
- [ ] **Interview list:** Often missing chronological sort — verify newest interviews appear first
- [ ] **Interview editing:** Often allows changing round number to duplicate values — add unique constraint on (applicationId, roundNumber)
- [ ] **API response:** Often not including interviews when fetching application — verify with integration test

---

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Embedded interview data | HIGH | Requires migration to separate table, data backfill |
| Missing cascade delete orphans | MEDIUM | Script to find and delete orphaned interviews by applicationId |
| No round tracking | MEDIUM | Add roundNumber field, infer from createdAt order for existing records |
| Stage/outcome inconsistency | LOW | Run script to reconcile based on business rules |

---

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Embedding in Application | Requirements: Define data model | Schema review before implementation |
| Cascade delete missing | Implementation: Schema definition | Integration test: delete app with interviews |
| Round number not tracked | Requirements: Specify round fields | Test: add 3 interviews, verify 1,2,3 |
| Stage transitions broken | Implementation: Business logic | Test: mark all interviews failed, verify stage |
| Date consistency | Implementation: Timestamp sync | Manual: add interview, check application updatedAt |
| Performance N+1 | Implementation: Query optimization | Load 50 apps, check query count <10 |

---

## Sources

- General software engineering knowledge on relational data modeling
- Common patterns from job application tracker implementations
- Prisma ORM best practices for one-to-many relationships

---

*Pitfalls research for: Interview Tracking (v3.4)*
*Researched: 2026-03-09*

**Confidence Assessment:**
| Area | Level | Reason |
|------|-------|--------|
| Data modeling pitfalls | HIGH | Based on standard relational design patterns |
| Cascade delete | HIGH | Prisma-specific, well-documented |
| Round tracking | HIGH | Common requirement for multi-round interviews |
| Stage transitions | MEDIUM | Business logic varies, general pattern applies |
| Performance | MEDIUM | Scale-dependent, general patterns identified |
