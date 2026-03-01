---
phase: 21
plan: wire-jba-client
type: implementation
wave: 1
depends_on: []
autonomous: true
must_haves:
  - User can link a bullet to a work history entry from the UI
  - User can view bullets filtered by work history entry in the UI
  - User can unlink a bullet from a work history entry in the UI
  - When editing a bullet, user can select which work history to associate it with
files_modified:
  - client/src/services/workHistory.ts
  - client/src/services/bullets.ts
  - client/src/features/bullets/components/BulletForm.tsx
  - client/src/features/bullets/components/BulletCard.tsx
  - client/src/features/bullets/components/BulletLibrary.tsx
  - client/src/features/bullets/bulletsApi.ts
---

# Phase 21: Wire JBA Client Service

**Phase Goal:** Add client-side service functions to connect UI to Bullet-Job Association API

**Phase Requirement IDs:** JBA-01, JBA-02, JBA-03, JBA-04

---

## Background

Phase 13 (Database Foundation) implemented the Bullet-Job Association API with three main endpoints:
- `POST /work-history/:id/bullets/:bulletId` - Link bullet (JBA-01)
- `GET /work-history/:id/bullets` - Get bullets by work history (JBA-02)
- `DELETE /work-history/:id/bullets/:bulletId` - Unlink bullet (JBA-03)

This phase adds the client-side wiring to connect the UI to these endpoints.

---

## Requirements Analysis

| Requirement | Description | API Endpoint |
|-------------|-------------|--------------|
| JBA-01 | User can link a bullet to a specific work history entry | `POST /work-history/:id/bullets/:bulletId` |
| JBA-02 | User can view bullets filtered by work history entry | `GET /work-history/:id/bullets` |
| JBA-03 | User can unlink a bullet from a work history entry | `DELETE /work-history/:id/bullets/:bulletId` |
| JBA-04 | When editing a bullet, user can select which work history to associate it with | Uses JBA-01 + JBA-03 combination |

---

## Implementation Tasks

<task>
<name>Add JBA Service Functions</name>
<files>client/src/services/workHistory.ts</files>
<action>
Add three new functions to the workHistory.ts service file:

```typescript
// JBA-01: Link bullet to work history
export async function linkBullet(workHistoryId: string, bulletId: string): Promise<void>

// JBA-02: Get bullets by work history
export async function getBulletsByWorkHistory(workHistoryId: string): Promise<Bullet[]>

// JBA-03: Unlink bullet from work history
export async function unlinkBullet(workHistoryId: string, bulletId: string): Promise<void>
```

**Must:**
- Follow existing service pattern (getAuthHeaders, error handling)
- Return proper types
- Handle API errors with meaningful messages
</action>
<verify>
<automated>npm run build --prefix client 2>&1 | head -20</automated>
</verify>
<done>
- JBA service functions added to workHistory.ts
- linkBullet, getBulletsByWorkHistory, unlinkBullet functions implemented
</done>
</task>

---

<task>
<name>Update Bullet Types</name>
<files>client/src/services/bullets.ts</files>
<action>
Update the Bullet interface to include work history associations:

```typescript
export interface Bullet {
  id: string;
  text: string;
  strength: number;
  userId: string;
  tags: BulletTag[];
  workHistories?: WorkHistorySummary[];  // Add this field
  createdAt: string;
  updatedAt: string;
}

export interface WorkHistorySummary {  // Add this type
  id: string;
  company: string;
  title: string;
}
```
</action>
<verify>
<automated>npm run build --prefix client 2>&1 | head -20</automated>
</verify>
<done>
- WorkHistorySummary type added
- Bullet interface updated with workHistories field
</done>
</task>

---

<task>
<name>Add Work History to BulletForm</name>
<files>client/src/features/bullets/components/BulletForm.tsx</files>
<action>
Add a work history dropdown/multi-select to the form:

**Changes:**
1. Import WorkHistory type and getWorkHistoryList function
2. Add useState for selectedWorkHistoryIds (array of strings)
3. Fetch work history list when form opens
4. Add MUI Autocomplete or Select component for work history selection
5. Display selected work histories as Chips
6. On submit, handle work history linking (unlink from old, link to new)

**Must:**
- Handle case where no work history exists
- Allow multi-select (bullets can apply to multiple jobs)
- Clear selection when creating new bullet, pre-populate when editing
</action>
<verify>
<automated>npm run build --prefix client 2>&1 | head -20</automated>
</verify>
<done>
- Work history multi-select added to BulletForm
- Chips display selected work histories
- Form handles linking/unlinking on save
</done>
</task>

---

<task>
<name>Display Work History in BulletCard</name>
<files>client/src/features/bullets/components/BulletCard.tsx</files>
<action>
Add work history association display:

**Changes:**
1. Display work history associations as chips below tags
2. Format: "Company - Title" for each associated work history
3. If more than 2 associations, show "+N more" chip

**Must:**
- Handle case where bullet has no work history associations
- Use muted styling to not compete with bullet text
</action>
<verify>
<automated>npm run build --prefix client 2>&1 | head -20</automated>
</verify>
<done>
- Work history chips displayed on BulletCard
- "+N more" overflow handling implemented
</done>
</task>

---

<task>
<name>Add Work History Filter to BulletLibrary</name>
<files>client/src/features/bullets/components/BulletLibrary.tsx</files>
<action>
Add filtering by work history:

**Changes:**
1. Add work history filter dropdown in the sidebar
2. Fetch work history list on component mount
3. When work history filter is selected, call getBulletsByWorkHistory
4. Combine tag filters and work history filter
5. Add "Clear work history filter" button

**Must:**
- Show work history options in filter dropdown
- Persist both tag and work history filters
- Update UI to show when filtered by work history
</action>
<verify>
<automated>npm run build --prefix client 2>&1 | head -20</automated>
</verify>
<done>
- Work history filter dropdown added to BulletLibrary
- Combined filtering with tags works correctly
- Clear filter button functional
</done>
</task>

---

<task>
<name>Add RTK Query Endpoints</name>
<files>client/src/features/bullets/bulletsApi.ts</files>
<action>
Add RTK Query endpoints for JBA operations (optional enhancement):

```typescript
// In bulletsApi.ts endpoints:
getBulletsByWorkHistory: builder.query<Bullet[], string>({
  query: (workHistoryId) => `/work-history/${workHistoryId}/bullets`,
  providesTags: ['Bullet'],
}),
linkBulletToWorkHistory: builder.mutation<void, { workHistoryId: string; bulletId: string }>({
  query: ({ workHistoryId, bulletId }) => ({
    url: `/work-history/${workHistoryId}/bullets/${bulletId}`,
    method: 'POST',
  }),
  invalidatesTags: ['Bullet'],
}),
unlinkBulletFromWorkHistory: builder.mutation<void, { workHistoryId: string; bulletId: string }>({
  query: ({ workHistoryId, bulletId }) => ({
    url: `/work-history/${workHistoryId}/bullets/${bulletId}`,
    method: 'DELETE',
  }),
  invalidatesTags: ['Bullet'],
}),
```
</action>
<verify>
<automated>npm run build --prefix client 2>&1 | head -20</automated>
</verify>
<done>
- RTK Query endpoints added for JBA operations
</done>
</task>

---

## Waves

### Wave 1: Core Service Integration
- Task 1: Add JBA Service Functions
- Task 2: Update Bullet Types

### Wave 2: UI Components
- Task 3: Add Work History to BulletForm
- Task 4: Display Work History in BulletCard

### Wave 3: Filtering and Polish
- Task 5: Add Work History Filter to BulletLibrary
- Task 6: Add RTK Query Endpoints (Optional)

---

## Files to Modify

| File | Changes |
|------|---------|
| `client/src/services/workHistory.ts` | Add linkBullet, unlinkBullet, getBulletsByWorkHistory functions |
| `client/src/services/bullets.ts` | Add WorkHistorySummary type, update Bullet interface |
| `client/src/features/bullets/components/BulletForm.tsx` | Add work history dropdown/multi-select |
| `client/src/features/bullets/components/BulletCard.tsx` | Display work history associations |
| `client/src/features/bullets/components/BulletLibrary.tsx` | Add work history filter |
| `client/src/features/bullets/bulletsApi.ts` | Add RTK Query endpoints (optional) |

---

## Verification Criteria (must_haves)

1. **User can link a bullet to a work history entry from the UI**
   - BulletForm has work history multi-select dropdown
   - Selecting work history and saving bullet links it via API

2. **User can view bullets filtered by work history entry in the UI**
   - BulletLibrary has work history filter dropdown
   - Selecting work history shows only linked bullets

3. **User can unlink a bullet from a work history entry in the UI**
   - In BulletCard, removing work history from bullet edit form unlinks it

4. **When editing a bullet, user can select which work history to associate it with**
   - BulletForm pre-populates with current work history associations
   - User can add/remove work history associations

---

## Success Criteria (what must be TRUE)

1. User can link a bullet to a work history entry from the UI
2. User can view bullets filtered by work history entry in the UI
3. User can unlink a bullet from a work history entry in the UI
4. When editing a bullet, user can select which work history to associate it with

---

## Notes

- Bullets can be associated with multiple work history entries (many-to-many)
- When deleting a work history entry, bullets are automatically unlinked (handled by backend)
- Consider edge cases: no work history entries, bullet already linked to selected work history
