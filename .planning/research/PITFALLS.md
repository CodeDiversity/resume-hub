# Pitfalls Research

**Domain:** Dashboard Metrics & Resume Management for Job Seeker SaaS
**Researched:** 2026-03-10
**Confidence:** MEDIUM

*Note: Web search was unavailable during research. Findings are based on established software engineering patterns and domain knowledge for SaaS job application trackers.*

---

## Critical Pitfalls

### Pitfall 1: Misleading Response Rate Metrics

**What goes wrong:**
Response rate displays a percentage that confuses users. For example, counting "ghosting" as non-response creates false hope, or treating rejected applications as if they never received a response misrepresents employer interest.

**Why it happens:**
The definition of "response" varies. Some users consider any non-rejection as a response, while others only count explicit replies. The metric doesn't account for time lag (recent applications haven't had time to receive responses).

**How to avoid:**
- Define clear metric semantics: explicit "respondedAt" field vs stage-based inference
- Show time-bounded metrics (e.g., "response rate in last 30 days")
- Display both "explicit responses" and "active status" separately
- The existing codebase already handles this correctly (see ApplicationStats.tsx lines 23-34)

**Warning signs:**
- Users asking "what does this number mean?"
- Metrics that fluctuate wildly with new data
- Complaints about "stale" numbers

**Phase to address:**
- Phase 1: Define metric semantics clearly in the spec before building dashboard components

---

### Pitfall 2: Delete Resume Without Application Cascade Warning

**What goes wrong:**
User deletes a resume that's being used by active job applications. Applications lose their associated resume data without warning, causing confusion when viewing application history.

**Why it happens:**
Resume CRUD and Application CRUD are separate concerns. Deleting a resume doesn't automatically update or warn about linked applications. The database may have orphaned references or null resume IDs.

**How to avoid:**
- Before delete: query applications using this resume
- Show warning modal: "This resume is used by X applications. Deleting will remove it from those applications."
- Offer option: either delete only the resume OR delete resume + update applications
- Implement soft delete (isDeleted flag) instead of hard delete for resumes

**Warning signs:**
- Applications showing "resume not found" or broken resume links
- Users confused about which resume was attached to which application
- Null reference errors in console when viewing old applications

**Phase to address:**
- Phase 1: Add delete confirmation with cascade check
- Phase 1: Consider soft delete pattern for resume entities

---

### Pitfall 3: Stale Dashboard Data After Mutations

**What goes wrong:**
User creates/edits a resume or application, but the dashboard stats don't update immediately. User sees old numbers, loses confidence in the system.

**Why it happens:**
RTK Query cache invalidation may not trigger immediately, or the dashboard query uses a different cache key than the mutation. Race conditions between optimistic updates and background refetches.

**How to avoid:**
- Ensure dashboard queries use the same tag types as mutations
- Explicitly invalidate relevant tags after create/update/delete
- Consider using `refetchOnMountOrArgChange` for dashboard queries
- Show optimistic updates for immediate feedback, then reconcile

**Warning signs:**
- Numbers don't change after user actions
- Need to refresh page to see updates
- Console shows cache-related warnings

**Phase to address:**
- Phase 1: Verify RTK Query tag invalidation covers dashboard components

---

### Pitfall 4: Empty State Confusion

**What goes wrong:**
New user sees empty dashboard with no context. No metrics displayed, no guidance on what to do first. User doesn't understand what the dashboard shows or how to populate it.

**Why it happens:**
Dashboard components assume existing data. No "first-time user" experience path. Empty states show generic "no data" messages without actionable guidance.

**How to avoid:**
- Design empty states with CTAs: "Add your first application to see response rates"
- Show placeholder metrics: "Start tracking to see your stats"
- Include brief explanation of what each metric means
- Link to relevant creation flows

**Warning signs:**
- High bounce rate on dashboard page
- Users asking "how do I get started?"
- Empty dashboard screenshots in user feedback

**Phase to address:**
- Phase 1: Include empty state designs in dashboard phase

---

### Pitfall 5: Metrics That Cause Anxiety Without Actionable Insights

**What goes wrong:**
Dashboard shows discouraging numbers (low response rate, many rejections) without providing next steps. Users feel bad but don't know what to do differently.

**Why it happens:**
Focus on "vanity metrics" rather than actionable insights. No guidance on what actions improve outcomes. Metrics designed for product analytics, not user motivation.

**How to avoid:**
- Pair negative metrics with actionable suggestions
- Example: Low response rate -> "Try tailoring your resume for each application"
- Show trends over time (improvement narrative) rather than absolute numbers
- Include comparative benchmarks (optional, with privacy controls)
- Focus on "leading indicators" users can influence

**Warning signs:**
- User complaints about feeling discouraged
- Metrics showing decline without context
- No clear correlation between user actions and metric changes

**Phase to address:**
- Phase 2: Add insights/recommendations if metrics phase is selected

---

### Pitfall 6: Resume Edit Without Preserving Draft State

**What goes wrong:**
User starts editing a resume, navigates away (accidentally or intentionally), and loses all unsaved changes. No draft auto-save, no warning about unsaved changes.

**Why it happens:**
Single-page app navigation doesn't preserve form state. Developers assume users will always save explicitly.

**How to avoid:**
- Implement auto-save to localStorage every 30 seconds
- Show "unsaved changes" warning when navigating away
- Preserve draft state in URL or query params for shareable edit links

**Warning signs:**
- User complaints about lost work
- No warning on back button during edit
- Browser refresh clears edit form

**Phase to address:**
- Phase 1: Add unsaved changes detection

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Hard delete resumes | Simpler DB schema | Lost historical context, broken application links | Only if implementing full audit log |
| Cache without invalidation | Faster initial load | Stale data, user confusion | Never - always invalidate properly |
| Client-side metric calculation | No API changes | Inconsistent calculations, performance issues at scale | Acceptable for MVP only |
| Skip empty states | Faster to "done" | Confused new users, abandoned accounts | Never |
| Single stat component reused | DRY code | Hard to customize per-metric behavior | Acceptable with prop flexibility |
| Skip undo for delete | Faster implementation | Permanent data loss on mistakes | Never - soft delete minimum |

---

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| RTK Query + Dashboard | Dashboard uses different query keys than mutations | Use consistent tag types, verify invalidation |
| Resume + Applications | Deleting resume breaks application references | Check references before delete, use soft delete |
| Stats + Real-time | Polling for stats causes excessive requests | Use SSE or polling with longer intervals for stats |
| Cache + Optimistic Updates | Optimistic update shows wrong value before mutation completes | Verify optimistic response shape matches real response |
| Dashboard + Resume List | Resume mutations don't refresh dashboard stats | Ensure tag invalidation covers both endpoints |

---

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Recalculating stats on every render | Dashboard slow with many applications | Memoize calculations, use useMemo | At 500+ applications |
| Fetching full data for stats | Unnecessary bandwidth, slow loads | Use aggregation endpoints or selective queries | At 1000+ records |
| No pagination on resume list | Memory issues with many resumes | Implement virtual scrolling or pagination | At 50+ resumes |
| Real-time stats polling | API rate limits, battery drain | Use 60-second intervals or on-demand refresh | With >10 concurrent users |
| N+1 query for resume applications | Each resume triggers separate query | Use Prisma include or batch fetch | At 100+ resumes |

---

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Exposing other users' resume data via IDOR | Privacy breach, data leak | Verify ownership in backend for all resume endpoints |
| Public resume links indexed by search engines | Unintended exposure | Add noindex meta, require authentication for link generation |
| Storing PII in resume analytics | Compliance violations (GDPR/CCPA) | Anonymize metrics data, don't store personal details in logs |
| Resume export allowing script injection | XSS attacks | Sanitize all exported content, use safe export formats |
| Allowing resume access without auth check | Unauthorized data access | Verify session on every resume API call |

---

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| No undo for delete | Accidental deletion causes data loss | Implement soft delete with 30-day recovery window |
| Resume list without search/sort | Hard to find specific resume among many | Add filter by date, name search, sort options |
| Edit in place without save confirmation | Unsaved changes lost on navigation | Show unsaved changes warning, auto-save drafts |
| No resume version history | Can't revert to previous version | Store version history, allow restore |
| Dashboard metrics without time range | Can't see trends or recent performance | Add date range selector (last 7/30/90 days) |
| Metrics that jump around | Confusing when numbers change unexpectedly | Use stable sorting, smooth transitions |

---

## "Looks Done But Isn't" Checklist

- [ ] **Dashboard:** Has loading state — verify shows skeleton/spinner, not just blank space
- [ ] **Dashboard:** Has error state — verify shows retry button, not just error message
- [ ] **Dashboard:** Has empty state — verify shows guidance, not just "no data"
- [ ] **Resume Delete:** Shows confirmation — verify warns about linked applications
- [ ] **Resume Delete:** Invalidates cache — verify dashboard refetches after delete
- [ ] **Resume Edit:** Optimistic update — verify UI updates immediately, not after API returns
- [ ] **Metrics:** Recalculate on data change — verify stats update when applications change
- [ ] **Public Resume:** Link works when logged out — verify unauthenticated access works
- [ ] **Resume List:** Has empty state for new users — verify shows "create first resume"
- [ ] **Unsaved Changes:** Warns on navigation — verify back button shows confirmation

---

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|-----------------|
| Deleted resume with linked apps | HIGH | Implement database backup restore or soft-delete recovery |
| Stale dashboard data | LOW | Force-refresh via query invalidation |
| Wrong metric calculation | MEDIUM | Fix calculation logic, notify users of correction |
| Lost unsaved resume changes | MEDIUM | Implement draft auto-save to localStorage |
| Broken application links after resume delete | MEDIUM | Script to nullify or reassign resume references |

---

## Pitfall-to-Phase Mapping

How roadmap phases should address these pitfalls.

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Misleading Response Rate | Phase 1: Define metric semantics in spec | User testing asks "what does this mean?" |
| Delete Resume Cascade | Phase 1: Add warning modal + soft delete | Test delete with linked applications |
| Stale Dashboard Data | Phase 1: Verify RTK Query invalidation | Create resume, verify dashboard updates |
| Empty State Confusion | Phase 1: Include empty states in design | New user walkthrough |
| Metrics Anxiety | Phase 2: Add insights (optional) | User feedback on dashboard usefulness |
| Unsaved Changes Lost | Phase 1: Add draft auto-save | Navigate away during edit, verify warning |
| Performance at scale | Phase 1: Use memoization + pagination | Load test with 500+ records |
| IDOR vulnerabilities | Phase 1: Backend ownership checks | Security audit on resume endpoints |
| Resume list search/sort | Phase 1: Add filtering UI | Test with 20+ resumes |

---

## Sources

*Note: Web search was unavailable. Findings based on:*

- Established patterns from RTK Query documentation on cache invalidation
- Common SaaS dashboard anti-patterns from software engineering experience
- Job seeker application tracker domain patterns
- Resume management CRUD best practices

*Confidence: MEDIUM — Core pitfalls are well-established patterns. Specific implementation details should be verified during phase execution.*

---

# Previous Pitfalls Research: Interview Tracking (v3.4)

*For reference, the following pitfalls were previously documented for the Interview Tracking feature (v3.4).*

**Domain:** Adding Interview Tracking to Existing Job Application Tracker
**Researched:** 2026-03-09
**Confidence:** HIGH

### Pitfall 1: Embedding Interview Data in Application Instead of Separate Model

**What goes wrong:**
Adding interview fields (interviewer, date, type, notes, outcome) directly to the Application model. When companies have multiple rounds (phone screen, technical, onsite), the Application table becomes cluttered with nullable fields.

**Why it happens:**
Developers take the path of least resistance. Adding columns to existing tables seems simpler than creating new models.

**How to avoid:**
Create a separate Interview model with a one-to-many relationship to Application.

**Phase to address:**
Requirements phase — define the data model before implementation starts.

---

### Pitfall 2: Forgetting Cascade Delete for Interview Records

**What goes wrong:**
Deleting an Application leaves orphaned Interview records. This causes data inconsistency and potential foreign key errors.

**Why it happens:**
Prisma defaults vary. Developers often test delete flows with empty applications.

**How to avoid:**
Define `onDelete: Cascade` for the Interview-to-Application relationship.

**Phase to address:**
Implementation phase — database schema and integration tests.

---

### Pitfall 3: Not Tracking Round Numbers Properly

**What goes wrong:**
Interviews are added without sequence context. Users cannot tell if an interview is round 1, round 2, or round 4.

**Why it happens:**
The rush to add features skips ordinal tracking.

**How to avoid:**
Add explicit `roundNumber` field and auto-increment based on existing rounds.

**Phase to address:**
Requirements phase — specify round tracking; Implementation phase — verify round auto-increment.

---

### Pitfall 4: Breaking Application Stage Transitions with Interview Outcomes

**What goes wrong:**
Interview outcome (passed/failed) doesn't automatically update the Application stage. Creates inconsistent state.

**Why it happens:**
Interview and Application are separate concerns but have business logic dependencies.

**How to avoid:**
Define business rules and implement in service layer: when all interviews failed, auto-update to REJECTED.

**Phase to address:**
Implementation phase — business logic implementation and integration tests.

---

### Pitfall 5: Not Handling Interview-to-Application Date Consistency

**What goes wrong:**
Interview scheduled date doesn't update application "last contact" or "respondedAt" fields.

**Why it happens:**
Interview scheduling is treated as standalone data.

**How to avoid:**
When creating/updating an interview, sync relevant timestamps to Application.

**Phase to address:**
Implementation phase — ensure interview operations update application timestamps.

---

*Pitfalls research for: Dashboard Improvements & Resume Management (v3.5)*
*Researched: 2026-03-10*
