# Stack Research

**Domain:** Resume Builder + Job Tracker SaaS
**Researched:** 2026-02-22
**Updated:** 2026-03-02 (v2.1 Work History Integration)
**Confidence:** HIGH

---

## v2.1 Work History Integration into Resume Builder - Required Stack

**No new npm packages required.** The existing stack fully supports integrating Work History selection into Resume Builder.

### Existing Infrastructure Already Supports This

| Component | Status | Purpose |
|-----------|--------|---------|
| WorkHistory model | Already exists | Prisma schema with bullets relation |
| WorkHistory service | Already exists | `getWorkHistoryList()` returns entries with linked bullets |
| WorkHistory service | Already exists | `getBulletsByWorkHistory(id)` fetches bullets per entry |
| ResumeBuilder pattern | Already exists | Handles Projects, Skills, Education, Training sections |
| ResumePDF | Already exists | Renders Projects, Skills sections |

### Why No New Packages Needed

The integration follows the exact same pattern already used for other sections:

1. **Data fetching**: `getWorkHistoryList()` already returns work history with bullets (see `client/src/services/workHistory.ts`)

2. **Section structure**: Existing `sections` JSON field supports `{ title: string, bulletIds: string[] }` - can reuse for Experience section

3. **UI components**: MUI Card, Checkbox, List already used for section selectors

4. **PDF rendering**: @react-pdf/renderer already handles Projects section - same pattern applies

### Implementation Pattern

```
ResumeBuilder.tsx
  ├── Add: getWorkHistoryList() import
  ├── Add: WorkHistory type import
  ├── Fetch: useEffect calls getWorkHistoryList() (like projects, skills)
  ├── State: workHistories: WorkHistory[]
  ├── UI: WorkHistory selection (similar to ProjectSelector pattern)
  └── Pass: workHistories to ResumePDF

ResumePDF.tsx
  └── Add: WorkHistory section rendering
      ├── Company, Title, Dates (header)
      └── Bullets under each entry
```

### Data Flow

```
User selects WorkHistory entries
    │
    ▼
Store workHistoryIds in Resume section
    │
    ▼
On PDF render:
  • Fetch WorkHistory by IDs
  • Fetch linked bullets per entry
  • Render: Company | Title | Date Range
           • Bullet 1
           • Bullet 2
```

### No Database Changes

The WorkHistory model already exists with bullet associations:

```prisma
// Already in schema.prisma
model WorkHistory {
  id          String   @id @default(cuid())
  company     String
  title       String
  startDate   DateTime
  endDate     DateTime?
  location    String?
  description String?  @db.Text
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  bullets     Bullet[]  // Already exists - many-to-many
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([userId])
}
```

### API Endpoints Already Available

| Endpoint | Method | Returns | Status |
|----------|--------|---------|--------|
| `/work-history` | GET | All work history with bullets | Already exists |
| `/work-history/:id` | GET | Single entry with bullets | Already exists |
| `/work-history/:id/bullets` | GET | Bullets for entry | Already exists |

### Frontend Changes Required

| File | Change | Pattern |
|------|--------|---------|
| `ResumeBuilder.tsx` | Add work history fetching | Follow projects pattern |
| `ResumeBuilder.tsx` | Add WorkHistory section | Follow Education pattern |
| `ResumePDF.tsx` | Add work history rendering | Follow Projects pattern |

**No new npm packages - verify:**

```bash
# These are already installed:
npm list @react-pdf/renderer @mui/material @reduxjs/toolkit @dnd-kit/core
```

---

## v2.0 Work History + Resume Sections - Required Stack

**No new npm packages required.** The existing stack fully supports the new features.

### Database Schema Changes (Prisma)

The main stack addition is **Prisma schema modeling** - not new npm packages.

| Model | Purpose | Fields |
|-------|---------|--------|
| `WorkHistory` | User's past employment | company, title, startDate, endDate, isCurrent, location, description |
| `WorkHistoryBullet` | Links bullets to work history | bulletId, workHistoryId, isDefault (for auto-suggestion) |

**Resume Sections (Projects, Skills, Education, Training):** Store as structured JSON in existing Resume model (similar to existing `sections` field). Only create separate tables if complex querying needed.

### Frontend Changes

| Pattern | Implementation | Notes |
|---------|---------------|-------|
| RTK Query | New workHistoryApi.ts | CRUD endpoints for work history |
| Feature slice | New workHistorySlice.ts | Co-locate with API, following existing pattern |
| MUI Components | Autocomplete, DatePicker, Card | For work history entry forms |

---

### Integration with Existing Bullet System

The key integration point is **linking Bullets to WorkHistory**:

```prisma
// WorkHistoryBullet - join table for bullet-workhistory association
model WorkHistoryBullet {
  id              String      @id @default(cuid())
  bulletId        String
  bullet          Bullet      @relation(fields: [bulletId], references: [id], onDelete: Cascade)
  workHistoryId   String
  workHistory     WorkHistory @relation(fields: [workHistoryId], references: [id], onDelete: Cascade)
  isDefault       Boolean     @default(false)  // auto-suggest for resume
  createdAt       DateTime    @default(now())

  @@unique([bulletId, workHistoryId])
  @@index([workHistoryId])
}
```

**Benefits:**
- Bullets can be reused across multiple work history entries
- `isDefault` flag enables auto-suggestion when building resumes
- Maintains existing Bullet model integrity

### Recommended Prisma Schema Changes

```prisma
// Add to schema.prisma

model WorkHistory {
  id          String   @id @default(cuid())
  company     String
  title       String
  startDate   DateTime
  endDate     DateTime?
  isCurrent   Boolean  @default(false)
  location    String?
  description String?  @db.Text
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  bullets     WorkHistoryBullet[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([userId])
}

model WorkHistoryBullet {
  id              String      @id @default(cuid())
  bulletId        String
  bullet          Bullet      @relation(fields: [bulletId], references: [id], onDelete: Cascade)
  workHistoryId   String
  workHistory     WorkHistory @relation(fields: [workHistoryId], references: [id], onDelete: Cascade)
  isDefault       Boolean     @default(false)
  createdAt       DateTime    @default(now())

  @@unique([bulletId, workHistoryId])
  @@index([workHistoryId])
}

// Update User model to add:
// workHistories WorkHistory[]
```

### Resume Sections Data Model

Two approaches for storing resume sections:

#### Approach 1: Extended JSON (Recommended for MVP)

The existing Resume model already has:
```prisma
sections Json @default("[]")  // { title: string, bulletIds: string[] }[]
```

Extend to support structured sections:
```typescript
type ResumeSection =
  | { type: 'experience'; workHistoryId: string; bulletIds: string[] }
  | { type: 'project'; name: string; bulletIds: string[]; description?: string }
  | { type: 'skills'; skillIds: string[] }
  | { type: 'education'; entries: EducationEntry[] }
  | { type: 'training'; entries: TrainingEntry[] };
```

#### Approach 2: Separate Models (If Complex Queries Needed)

Only needed if you need to:
- Search/filter by skill name across resumes
- Generate skill analytics
- Complex education history management

**Recommendation:** Start with JSON approach. Create separate models only when MVP proves need.

---

## v2.0 Work History + Resume Sections - Required Stack

**No new npm packages required.** The existing stack fully supports the new features.

### Database Schema Changes (Prisma)

The main stack addition is **Prisma schema modeling** - not new npm packages.

| Model | Purpose | Fields |
|-------|---------|--------|
| `WorkHistory` | User's past employment | company, title, startDate, endDate, isCurrent, location, description |
| `WorkHistoryBullet` | Links bullets to work history | bulletId, workHistoryId, isDefault (for auto-suggestion) |

**Resume Sections (Projects, Skills, Education, Training):** Store as structured JSON in existing Resume model (similar to existing `sections` field). Only create separate tables if complex querying needed.

### Frontend Changes

| Pattern | Implementation | Notes |
|---------|---------------|-------|
| RTK Query | New workHistoryApi.ts | CRUD endpoints for work history |
| Feature slice | New workHistorySlice.ts | Co-locate with API, following existing pattern |
| MUI Components | Autocomplete, DatePicker, Card | For work history entry forms |

---

## v1.2 Navigation Bar - Required Stack

**No new packages needed.** The navigation bar can be built entirely with existing dependencies.

### Navigation Components (Already Installed)

| Component | Package | Purpose | Why |
|-----------|---------|---------|-----|
| AppBar | @mui/material | Top navigation bar | Official MUI component, fixed positions |
| Toolbar | @mui/material | AppBar content container | Standard MUI layout component |
| Drawer | @mui/material | Side navigation (mobile) | Official MUI drawer with responsive variants |
| IconButton | @mui/material | Menu toggle button | For hamburger menu on mobile |
| List, ListItem, ListItemButton | @mui/material | Navigation links | Material Design navigation patterns |
| useMediaQuery | @mui/material | Responsive breakpoints | Detect screen size for drawer behavior |
| Box | @mui/material | Layout container | Flexbox layouts |
| Avatar | @mui/material | User profile display | Show user avatar in nav |
| Menu, MenuItem | @mui/material | User dropdown | Logout option |

### Icons (Already Installed)

| Icon | Package | Purpose |
|------|---------|---------|
| MenuIcon | @mui/icons-material | Hamburger menu for mobile |
| DashboardIcon | @mui/icons-material | Dashboard link |
| LibraryBooksIcon | @mui/icons-material | Bullet library link |
| WorkIcon | @mui/icons-material | Jobs link |
| AssignmentIcon | @mui/icons-material | Applications link |
| DescriptionIcon | @mui/icons-material | Resume builder link |
| LogoutIcon | @mui/icons-material | Logout action |

### State Management (Already Available)

| Technology | Purpose | Why |
|------------|---------|-----|
| Redux Toolkit | Access auth state | Already handles user state and logout action |
| useSelector | Read user from store | Get current user for nav display |
| useDispatch | Dispatch logout action | Trigger logout from nav |

### React Router Integration (Already Installed)

| Hook | Purpose |
|------|---------|
| useNavigate | Programmatic navigation |
| useLocation | Get current path for active state |
| Outlet | Nested route rendering in layout |

---

## Integration Approach

### 1. Create Layout Component
Create `client/src/components/layout/Layout.tsx` containing:
- AppBar with logo, menu button (mobile), user menu
- Drawer with navigation links
- Main content area with `Outlet` for nested routes

### 2. Wrap Protected Routes
Modify App.tsx to use the Layout component for authenticated routes:

```tsx
// App.tsx pattern
<Route path="/dashboard" element={
  <ProtectedRoute>
    <Layout>
      <Dashboard />
    </Layout>
  </ProtectedRoute>
} />
```

### 3. Active Route Highlighting
Use `useLocation()` to determine current path and apply active styling:

```tsx
const location = useLocation();
const isActive = (path: string) => location.pathname.startsWith(path);
<ListItemButton selected={isActive('/dashboard')}>
```

### 4. Responsive Behavior
Use MUI's `useMediaQuery` hook:

```tsx
const isMobile = useMediaQuery(theme.breakpoints.down('md'));
// Show Drawer (temporary) on mobile
// Show Drawer (permanent) on desktop
```

### Navigation Routes Mapping

| Route | Path | Icon | Component |
|-------|------|------|-----------|
| Dashboard | /dashboard | DashboardIcon | DashboardPage |
| Bullets | /bullets | LibraryBooksIcon | BulletLibraryPage |
| Jobs | /jobs | WorkIcon | JobsPage |
| Applications | /applications | AssignmentIcon | ApplicationsPage |
| Resume Builder | /resumes/build | DescriptionIcon | BuildResumePage |

---

## Recommended Stack (v1.1 UX Improvements)

### Current Stack (Already Installed)

| Technology | Version | Purpose | Status |
|------------|---------|---------|--------|
| Vite | 7.x | Build tool | Installed |
| TypeScript | 5.9.x | Type safety | Installed |
| React | 19.x | UI library | Installed |
| Material UI (MUI) | 7.x | UI component library | Installed |
| TanStack Query | 5.x | Server state | Installed |
| React Router | 7.x | Routing | Installed |

### v1.1 UX Improvements - Required Additions

| Library | Version | Purpose | Why Recommended |
|---------|---------|---------|-----------------|
| react-hook-form | ^7.60.0 | Form state management | Industry standard, minimal re-renders vs controlled components |
| @hookform/resolvers | ^2.10.0 | Zod integration | Type-safe schema validation |
| zod | ^3.25.0 | Schema validation | TypeScript-first, used by MUI team |

**Why only add these:**
- Current forms use manual useState + onChange (LoginForm, BulletForm)
- react-hook-form reduces re-renders by 90%+ vs controlled components
- Zod provides runtime validation with TypeScript inference

---

## Core Technologies

### Full Stack

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Vite | 7.x | Build tool | Fast dev server, optimized builds, excellent DX |
| TypeScript | 5.x | Type safety | Essential for maintainable SaaS codebases |
| React | 19.x | UI library | First-class Vite support; modern concurrent features |
| Material UI (MUI) | 7.x | UI component library | Comprehensive components; theming support; accessibility built-in |
| NestJS | 11.x | Backend framework | TypeScript full-stack, Prisma integration |
| Prisma | 6.x | ORM | Type-safe database access |
| PostgreSQL | Latest | Database | Primary data store |
| TanStack Query | 5.x | Server state | Best for caching/API data; automatic background refetch |
| React Router | 7.x | Routing | Standard React routing; works well with Vite |
| React Hook Form | 7.x | Form handling | Minimal re-renders; integrates with Zod for validation |
| Zod | 3.x | Schema validation | TypeScript-first; works seamlessly with forms |
| @react-pdf/renderer | 4.x | PDF generation | Resume PDF export |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @dnd-kit/core | 6.x | Drag and drop | Resume builder bullet reordering |
| @dnd-kit/sortable | 10.x | Sortable lists | Application kanban board |
| date-fns | 3.x | Date manipulation | Application deadline tracking |
| uuid | 11.x | ID generation | Client-side ID generation |
| @emotion/react, @emotion/styled | 11.x | CSS-in-JS runtime | Required by MUI for styled engine |
| @mui/icons-material | 7.x | Material icons | Icon library for MUI |
| @hookform/resolvers | Latest | Zod integration | For connecting React Hook Form with Zod |

---

## v1.1 UX Features - MUI Components to Use

### Onboarding Flow

| MUI Component | Purpose | Integration Point |
|----------------|---------|-------------------|
| MUI Stepper | Multi-step onboarding | Dashboard or dedicated onboarding route |
| MUI Dialog | Modal onboarding tips | Tooltip overlays for first-time users |
| MUI Card | Onboarding welcome cards | Welcome screen after registration |

### Navigation Structure

| MUI Component | Purpose | Integration Point |
|----------------|---------|-------------------|
| MUI Breadcrumbs | Route breadcrumbs | Add to page headers (Jobs > Job Detail) |
| MUI AppBar | Top navigation | Upgrade Dashboard AppBar with links |
| MUI Drawer | Side navigation | Optional - for larger screen nav |
| React Router Outlet | Nested routes | Structure: /jobs/:id/parse |

### Loading & Empty States

| MUI Component | Purpose | Integration Point |
|----------------|---------|-------------------|
| MUI Skeleton | Content loading | BulletLibrary, JobList, ApplicationKanban |
| MUI CircularProgress | Inline loading | Button loading states, list loading |
| MUI LinearProgress | Progress bars | Form submission progress |
| MUI Backdrop | Full-screen loading | Page transitions |
| MUI Alert | Empty/error states | Empty bullet library, no jobs found |
| MUI Typography + Box | Empty states | Custom empty illustrations |

### Form Validation

| Approach | Purpose | Integration Point |
|----------|---------|-------------------|
| react-hook-form + Zod | Form validation | LoginForm, RegisterForm, BulletForm, JobForm |
| MUI TextField error prop | Field-level errors | TextField with error={true} helperText |
| MUI Alert | Form-level errors | Error alerts above forms |
| MUI Snackbar | Success feedback | Auto-hide success messages |

---

## Installation

```bash
# v2.1 - No new packages needed
# Just follow existing patterns in ResumeBuilder.tsx

# v2.0 - No new packages needed
# Just Prisma schema changes:
cd server
npx prisma generate
npx prisma db push

# Form validation (NEW for v1.1)
npm install react-hook-form@^7.60.0 @hookform/resolvers@^2.10.0 zod@^3.25.0
```

---

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|------------------------|
| react-hook-form + Zod | Yup + Yup resolver | Only if team prefers Yup API |
| MUI Stepper | react-joyride | Only if need guided walkthrough overlays |
| MUI Skeleton | Custom loaders | Only if MUI skeleton insufficient |
| JSON for resume sections | Separate database tables | Only if complex querying/filtering needed per section |
| WorkHistory model | Reuse existing Job model | Don't - Job is for target jobs, WorkHistory is for user's employment history (different concepts) |

---

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Formik | Outperformed by react-hook-form | react-hook-form |
| Redux Form | Unnecessary complexity | react-hook-form |
| react-joyride | Overkill for simple onboarding | MUI Stepper + Dialog |
| Custom loading components | MUI already provides | MUI Skeleton, CircularProgress |
| Separate packages for form validation | MUI v7 + existing patterns sufficient | Use existing validation patterns |
| New state management | Redux Toolkit already configured | Extend with new feature slices |
| Document databases (MongoDB) | PostgreSQL + Prisma working well | Keep existing relational schema |

---

## react-hook-form + MUI Integration Pattern

```typescript
import { useForm, Controller } from 'react-hook-form';
import { TextField, Alert, CircularProgress } from '@mui/material';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

function LoginForm() {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: LoginFormData) => {
    await login(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Controller
        name="email"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            label="Email"
            fullWidth
            error={!!errors.email}
            helperText={errors.email?.message}
            margin="normal"
          />
        )}
      />
      <Controller
        name="password"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            label="Password"
            type="password"
            fullWidth
            error={!!errors.password}
            helperText={errors.password?.message}
            margin="normal"
          />
        )}
      />
      <Button
        type="submit"
        fullWidth
        variant="contained"
        disabled={isSubmitting}
      >
        {isSubmitting ? <CircularProgress size={24} /> : 'Sign In'}
      </Button>
    </form>
  );
}
```

---

## Version Compatibility

| Package | Version | Compatible With | Notes |
|---------|---------|-----------------|-------|
| react-hook-form | ^7.60.0 | React 19, MUI v7 | Current project |
| zod | ^3.25.0 | TypeScript 5.x | Full type inference |
| @hookform/resolvers | ^2.10.0 | react-hook-form 7.x | Built-in Zod resolver |
| @mui/material | ^7.3.8 | React 19, Emotion 11.x | Current project |
| react-router-dom | ^7.13.0 | React 19 | Current project |
| Prisma 6.x | PostgreSQL, NestJS | Current server uses Prisma |

---

## Architecture Pattern

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (Vite)                          │
│   React 19 + MUI v7 + TanStack Query + React Router v7     │
│                                                              │
│   ┌──────────────┐  ┌────────────┐  ┌──────────────────┐   │
│   │  Components  │  │   Hooks    │  │     Services     │   │
│   │  (MUI)       │  │ (useAuth)  │  │  (API calls)     │   │
│   └──────────────┘  └────────────┘  └──────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Backend (NestJS)                         │
│   Prisma ORM + PostgreSQL + JWT Auth                        │
└─────────────────────────────────────────────────────────────┘
```

---

## Sources

- [MUI AppBar Documentation](https://mui.com/material-ui/react-app-bar/) — Official MUI v7 documentation
- [MUI Drawer Documentation](https://mui.com/material-ui/react-drawer/) — Drawer component with responsive variants
- [MUI useMediaQuery](https://mui.com/material-ui/react-use-media-query/) — Responsive breakpoint detection
- [React Router Documentation](https://reactrouter.com/) — useNavigate, useLocation hooks
- MUI Skeleton Documentation — https://mui.com/material-ui/react-skeleton/
- MUI Stepper Documentation — https://mui.com/material-ui/react-stepper/
- MUI Breadcrumbs Documentation — https://mui.com/material-ui/react-breadcrumbs/
- React Hook Form Documentation — https://react-hook-form.com/docs/useform
- Zod Documentation — https://zod.dev/
- Current project package.json — React 19, MUI 7.3.8, React Router 7.13.0
- Existing Prisma schema — `/Users/michaelrobert/Documents/GitHub/resume-hub/server/prisma/schema.prisma`
- Existing feature structure — `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/`
- WorkHistory service — `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/services/workHistory.ts`
- ResumeBuilder — `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/resumes/components/ResumeBuilder.tsx`
- ResumePDF — `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/resumes/components/ResumePDF.tsx`

---

*Stack research for: Resume Builder + Job Tracker SaaS*
*Researched: 2026-02-22*
*Updated: 2026-03-02 (v2.1 Work History Integration)*
