# Feature Research: Dashboard Improvements & Resume Management (v3.5)

**Domain:** Job Seeker Dashboard & Resume Management
**Researched:** 2026-03-10
**Confidence:** MEDIUM (Domain knowledge of ATS patterns; web search had API limitations)

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist in any job seeker dashboard. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Dependencies | Notes |
|---------|--------------|------------|--------------|-------|
| **Application overview** | Users want to see all their applications at a glance | LOW | Applications (existing) | Summary counts by stage |
| **Recent activity feed** | Users want to see what they recently updated | LOW | Applications, Interviews | Last 5-10 items chronologically |
| **Quick stats (total apps, response rate)** | Basic metrics at a glance | LOW | Applications | Calculated from existing data |
| **Upcoming interviews widget** | Users need to see scheduled interviews | LOW | Interviews (existing) | Next 3-5 scheduled |
| **Resume list on dashboard** | Users need to see/create resumes from dashboard | LOW | Resumes (existing) | List of user's resumes |
| **Edit existing resume** | Users need to modify resumes after creation | LOW | Resumes (existing) | Navigate to resume builder |
| **Delete resume** | Users may have outdated resumes to remove | LOW | Resumes | Soft or hard delete |

### Differentiators (Competitive Advantage)

Features that set Resume Hub apart. Not required, but valuable for competitive positioning.

| Feature | Value Proposition | Complexity | Dependencies | Notes |
|---------|-------------------|------------|--------------|-------|
| **Funnel visualization** | Visual representation of pipeline health | MEDIUM | Applications, Interviews | Applied -> Interview -> Offer |
| **Time-in-stage analysis** | Know how long stuck in each stage | MEDIUM | Applications | Days per stage calculation |
| **Response rate trend** | See if response rate improving over time | MEDIUM | Applications | Weekly/monthly aggregation |
| **Resume-application pairing** | Track which resume used for which application | MEDIUM | Applications, Resumes | New relationship needed |
| **Public resume view counts** | Know if recruiters viewing shared resumes | MEDIUM | Resumes | Track visits to public links |
| **Resume comparison** | Compare metrics across resumes | HIGH | Resumes, Public views | Compare views, tailor success |
| **Actionable recommendations** | AI or rule-based suggestions | HIGH | Applications, Interviews | "You've been in REJECTED for 30 days" |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| **Real-time notifications** | Users want instant updates | Requires WebSockets, adds complexity, notification fatigue | Manual refresh or polling |
| **Email integrations** | Import applications from Gmail | OAuth complexity, privacy concerns, scope creep | Manual entry is acceptable |
| **Job board integration** | Apply directly from Resume Hub | API deals with each job board, maintenance burden | Keep as linking tool |
| **Unlimited resume versions** | Keep every edit | Storage costs, UI clutter, rarely used | Limit to last 5 versions |
| **Social sharing of resumes** | Share on LinkedIn, Twitter | Privacy concerns, resume被视为 "spam" | Keep share link private |
| **Resume analytics by company** | Know which companies viewed resume | Requires company tracking, privacy issues | Aggregate views only |

## Feature Dependencies

```
[Dashboard Page]
    ├──requires──> [Stats API (aggregations)]
    │                  └──requires──> [Applications, Interviews]
    ├──requires──> [Recent Activity Feed]
    │                  └──requires──> [Applications, Interviews]
    ├──requires──> [Upcoming Interviews Widget]
    │                  └──requires──> [Interviews]
    └──requires──> [Resume List]
                       └──requires──> [Resumes]

[Resume CRUD]
    └──requires──> [Resume Model (exists)]

[Resume-Application Pairing]
    └──requires──> [Application-Resume Relation]
                       └──requires──> [Applications, Resumes]

[Resume View Tracking]
    └──requires──> [Public Link Visits Table]
                       └──requires──> [Resumes (exists)]

[Edit Resume Flow]
    └──requires──> [Resume Builder (existing)]
    └──requires──> [Resume ID in URL]

[Delete Resume Flow]
    └──requires──> [Confirm dialog]
    └──requires──> [Handle public links (invalidate or 404)]
```

### Dependency Notes

- **Dashboard aggregates existing data:** No new core models needed - just aggregation queries
- **Resume edit/delete extends existing:** Resume builder exists, just need routing
- **Resume-application pairing is NEW:** Requires adding resumeId to Application or a join table
- **Public view tracking is NEW:** Requires a new table to log visits to public links

## MVP Definition

### Launch With (v3.5)

Core dashboard functionality that makes the product feel complete.

- [ ] **Application overview widget** — Summary counts by stage (Applied, Interview, Offer, Rejected, Ghosted)
- [ ] **Recent activity feed** — Last 10 updated items with timestamps
- [ ] **Quick stats bar** — Total applications, response rate %, interview rate %
- [ ] **Upcoming interviews widget** — Next 3 scheduled interviews with date/time
- [ ] **Resume list on dashboard** — Show user's resumes with create new button
- [ ] **Edit resume from dashboard** — Click resume to open builder with that data
- [ ] **Delete resume** — Remove resume with confirmation dialog

### Add After Core Works (v3.5.x)

Features to add once dashboard is stable.

- [ ] **Funnel visualization** — Bar or funnel chart showing stage distribution
- [ ] **Resume-application pairing** — Select which resume used when creating/editing application
- [ ] **Public resume view tracking** — Log and display view counts on public links
- [ ] **Time-in-stage metrics** — Show average days per stage
- [ ] **Interview-to-offer conversion** — Already partially done in v3.4, integrate into dashboard

### Future Consideration (v4.0+)

Features to defer until product-market fit is established.

- [ ] **Response rate trends** — Chart over time
- [ ] **Resume comparison tool** — Side-by-side metrics
- [ ] **Actionable recommendations** — AI suggestions
- [ ] **Job alerts/notifications** — When new relevant jobs posted
- [ ] **Export to PDF/Word** — Download resume in different formats
- [ ] **Cover letter management** — Pair with resumes

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Application overview (counts by stage) | HIGH | LOW | P1 |
| Quick stats bar | HIGH | LOW | P1 |
| Recent activity feed | MEDIUM | LOW | P1 |
| Upcoming interviews widget | HIGH | LOW | P1 |
| Resume list on dashboard | HIGH | LOW | P1 |
| Edit resume from dashboard | HIGH | LOW | P1 |
| Delete resume | MEDIUM | LOW | P1 |
| Resume-application pairing | MEDIUM | MEDIUM | P2 |
| Public resume view tracking | MEDIUM | MEDIUM | P2 |
| Funnel visualization | MEDIUM | MEDIUM | P2 |
| Time-in-stage analysis | MEDIUM | MEDIUM | P2 |
| Response rate trends | LOW | MEDIUM | P3 |
| Resume comparison | LOW | HIGH | P3 |

**Priority key:**
- P1: Must have for v3.5 launch
- P2: Should have, add when possible
- P3: Nice to have, defer to future

## Competitor Feature Analysis

| Feature | Huntr.dev | Teal | Resume Hub (Current) | Our Approach (v3.5) |
|---------|-----------|------|----------------------|---------------------|
| Application counts | Yes | Yes | No (in progress) | Add to dashboard |
| Activity feed | Yes | Yes | No | Add to dashboard |
| Quick stats | Basic | Advanced | No | Add basic stats |
| Upcoming interviews | Yes | Yes | No | Add widget |
| Resume list | No | Yes | No | Add to dashboard |
| Resume edit/delete | N/A | N/A | Create only | Add CRUD |
| Resume versioning | N/A | Yes | No | Defer |
| Resume views | N/A | Yes | No | Add basic tracking |
| Funnel visualization | Yes | Yes | No | Add chart |
| Time-in-stage | Basic | Advanced | No | Add basic |

**Key insight:** Leading job seeker tools combine dashboard with resume management. Huntr is application-focused, Teal balances applications + resumes. Resume Hub should follow Teal's pattern: strong resume management integrated with application tracking.

**Our approach:** Prioritize dashboard overview + resume CRUD in v3.5. Resume analytics and advanced features come later.

## Data Model Suggestions

### Existing Models (from v3.4 research)

```prisma
// Already exists
model Resume {
  id          String   @id @default(cuid())
  userId      String
  name        String
  content     Json     // Resume builder content
  isPublic    Boolean  @default(false)
  publicSlug  String?  @unique
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model Application {
  id          String           @id @default(cuid())
  userId      String
  job         Job              @relation(...)
  stage       ApplicationStage
  resumeId    String?          // NEW: Link to resume used
  resume      Resume?          @relation(fields: [resumeId], references: [id])
  // ... existing fields
}
```

### New Models (v3.5)

```prisma
// NEW: Track public resume views
model ResumeView {
  id        String   @id @default(cuid())
  resumeId  String
  resume    Resume   @relation(fields: [resumeId], references: [id], onDelete: Cascade)
  viewedAt  DateTime @default(now())
  referrer  String?  // Optional: where they came from
  userAgent String?  // Optional: browser info

  @@index([resumeId])
  @@index([viewedAt])
}
```

## Sources

- Huntr.dev product analysis — Job seeker focused competitor
- Teal product analysis — Resume + application management
- v3.4 Interview Tracking research — Existing feature context
- v3.3 Applications Refresh research — Existing feature context
- General ATS best practices — Domain knowledge
- Dashboard UX patterns — Standard SaaS conventions

---

*Feature research for: Dashboard Improvements & Resume Management (v3.5)*
*Researched: 2026-03-10*
