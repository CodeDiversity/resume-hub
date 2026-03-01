# Phase 21: Wire JBA Client Service - Research

**Phase Goal:** Add client-side service functions to connect UI to Bullet-Job Association API

**Phase Requirement IDs:** JBA-01, JBA-02, JBA-03, JBA-04

---

## Background

Phase 13 (Database Foundation) implemented the Bullet-Job Association API with three main endpoints in the work-history controller. Phase 21 is a gap closure phase - the backend exists, now we need the frontend integration.

---

## Requirements Analysis

| Requirement | Description | Backend API |
|-------------|-------------|-------------|
| JBA-01 | User can link a bullet to a specific work history entry | `POST /work-history/:id/bullets/:bulletId` |
| JBA-02 | User can view bullets filtered by work history entry | `GET /work-history/:id/bullets` |
| JBA-03 | User can unlink a bullet from a work history entry | `DELETE /work-history/:id/bullets/:bulletId` |
| JBA-04 | When editing a bullet, user can select which work history to associate it with | `PATCH /work-history/:id` with `bulletIds` or re-link via delete + create |

---

## Backend API Details

### Work History Controller Endpoints

From `/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/work-history/work-history.controller.ts`:

```typescript
// JBA-01: Link bullet to work history
@Post(':id/bullets/:bulletId')
async linkBullet(@Request() req, @Param('id') id: string, @Param('bulletId') bulletId: string)

// JBA-02: Get bullets by work history
@Get(':id/bullets')
async getBullets(@Request() req, @Param('id') id: string)

// JBA-03: Unlink bullet from work history
@Delete(':id/bullets/:bulletId')
async unlinkBullet(@Request() req, @Param('id') id: string, @Param('bulletId') bulletId: string)
```

### Prisma Schema Relationship

From `/Users/michaelrobert/Documents/GitHub/resume-hub/server/prisma/schema.prisma`:

```prisma
model Bullet {
  id        String   @id @default(cuid())
  text      String
  strength  Int      @default(3)
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  tags      BulletTag[]
  workHistories WorkHistory[]  // Many-to-many relationship
  // ...
}

model WorkHistory {
  id          String   @id @default(cuid())
  company     String
  title       String
  startDate   DateTime
  // ...
  bullets     Bullet[]  // Many-to-many relationship
  // ...
}
```

---

## Frontend Architecture

### Tech Stack
- **Framework:** React with TypeScript
- **State Management:** Redux Toolkit (RTK) with RTK Query
- **HTTP Client:** Fetch API via RTK Query
- **UI Components:** Material UI (MUI)
- **API Base URL:** `import.meta.env.VITE_API_URL || 'http://localhost:3001'`

### Project Structure

```
client/src/
├── app/
│   └── store.ts              # Redux store configuration
├── features/
│   ├── bullets/
│   │   ├── bulletsApi.ts     # RTK Query API definition
│   │   ├── bulletsSlice.ts   # Local state slice
│   │   └── components/       # Bullet components
│   ├── work-history/
│   │   ├── components/       # Work history components
│   │   └── WorkHistoryPage.tsx
│   └── [other features]
└── services/
    ├── bullets.ts            # Standalone bullet service functions
    ├── workHistory.ts       # Work history service functions
    └── [other services]
```

### Existing API Service Pattern

Services follow a consistent pattern. Example from `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/services/workHistory.ts`:

```typescript
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function linkBullet(workHistoryId: string, bulletId: string): Promise<void> {
  const response = await fetch(`${API_BASE}/work-history/${workHistoryId}/bullets/${bulletId}`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  // Error handling...
}
```

### RTK Query Pattern

The project also uses RTK Query for API calls. Example from `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/bullets/bulletsApi.ts`:

```typescript
export const bulletsApi = createApi({
  reducerPath: 'bulletsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('auth_token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Bullet'],
  endpoints: (builder) => ({
    getBullets: builder.query<Bullet[], string[] | void>({...}),
    createBullet: builder.mutation<Bullet, CreateBulletDto>({...}),
    // ...
  }),
});
```

### Redux Store Configuration

From `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/app/store.ts`:

```typescript
export const store = configureStore({
  reducer: {
    auth: authReducer,
    jobs: jobsReducer,
    bullets: bulletsReducer,
    resumes: resumesReducer,
    applications: applicationsReducer,
    ui: uiReducer,
    [authApi.reducerPath]: authApi.reducer,
    [jobsApi.reducerPath]: jobsApi.reducer,
    [bulletsApi.reducerPath]: bulletsApi.reducer,
    // ...
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({...}).concat(
      authApi.middleware,
      jobsApi.middleware,
      bulletsApi.middleware,
      // ...
    ),
});
```

---

## Implementation Plan Considerations

### Option 1: Extend Existing Services

Add JBA functions to existing `/client/src/services/workHistory.ts` or create a new dedicated service file.

**Pros:** Simple, follows existing pattern, minimal new files
**Cons:** Mixes concerns with work history CRUD operations

### Option 2: Add to Work History RTK Query API

Add JBA endpoints to the work-history feature's RTK Query API (if one exists).

**Pros:** Consistent with RTK Query pattern, better caching
**Cons:** Need to check if work-history API exists

### Option 3: Create New JBA Service

Create a new dedicated service file (e.g., `bulletJobAssociation.ts`) following the standalone pattern.

**Pros:** Clean separation of concerns, easy to find
**Cons:** Additional file to maintain

---

## Key Integration Points

### 1. BulletForm Component

Location: `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/bullets/components/BulletForm.tsx`

**Current State:** Contains fields for text, strength, and tags. No work history association.

**Required Changes:**
- Add a dropdown/multi-select for work history entries
- Fetch work history list when form opens
- On submit, handle work history association

### 2. BulletCard Component

Location: `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/bullets/components/BulletCard.tsx`

**Current State:** Displays bullet text, strength, and tags. No work history info.

**Required Changes:**
- Display associated work history (company + title)
- Optional: Add link/unlink button

### 3. Work History Detail View

**Required Changes:**
- Add "View Bullets" functionality to show bullets linked to a specific work history entry
- Add ability to link/unlink bullets from work history cards

### 4. Bullet Library Enhancement

Location: `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/bullets/components/BulletLibrary.tsx`

**Required Changes:**
- Add filter by work history
- Show work history association in bullet list

---

## Success Criteria

1. **User can link a bullet to a work history entry from the UI**
   - Implementation: Add link action in bullet card or form
   - API: `POST /work-history/:id/bullets/:bulletId`

2. **User can view bullets filtered by work history entry in the UI**
   - Implementation: Add filter dropdown in BulletLibrary
   - API: `GET /work-history/:id/bullets`

3. **User can unlink a bullet from a work history entry in the UI**
   - Implementation: Add unlink action in bullet card or work history detail
   - API: `DELETE /work-history/:id/bullets/:bulletId`

4. **When editing a bullet, user can select which work history to associate it with**
   - Implementation: Add work history dropdown in BulletForm
   - API: Uses JBA-01 and JBA-03 combination

---

## Risks and Considerations

1. **Many-to-Many Relationship:** Bullets can be associated with multiple work history entries. Need to decide if this is allowed or restrict to one.

2. **Cascading Deletes:** When deleting a work history entry, bullets should be automatically unlinked (already handled by Prisma).

3. **User Experience:** Consider showing work history association in multiple places (bullet card, bullet form, work history detail).

4. **Data Freshness:** Need to ensure bullet list refreshes after linking/unlinking.

---

## Questions for Planning

1. Should bullets be limited to one work history entry, or allow multiple?
2. Should the work history dropdown in BulletForm be single-select or multi-select?
3. Should associated work history be displayed in BulletCard always, or only on hover?
4. Where should the "view bullets by work history" feature live - in WorkHistoryPage or BulletLibrary?
