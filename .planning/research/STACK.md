# Stack Research: Interview Tracking (v3.4)

**Domain:** Interview Tracking with Multiple Rounds
**Researched:** 2026-03-09
**Confidence:** HIGH

## Recommendation Summary

The existing stack is sufficient for interview tracking with one small addition. The key need is date/time picking for scheduling interviews, which requires adding MUI X Date Pickers and dayjs. All other functionality (state management, API handling, form validation) is already covered by existing tools.

## Current Stack Status

| Technology | Current Version | Status |
|------------|------------------|--------|
| React | 19.2.0 | Current |
| MUI | 7.3.8 | Current |
| Redux Toolkit | 2.11.2 | Current |
| React Query | 5.90.21 | Current |
| NestJS | 11.1.14 | Current |
| Prisma | 6.19.2 | Current |
| Zod | 4.3.6 | Current |

## Required Changes

### 1. Date/Time Picker for Interview Scheduling

**Need:** Select date and time for interview scheduling

**Solution:** Add MUI X Date Pickers with dayjs adapter:

```bash
cd client
npm install @mui/x-date-pickers@^8.27.0 dayjs@^1.11.13
```

MUI X Date Pickers 8.x pairs with MUI 7.x and provides:
- `DateTimePicker` for combined date + time selection
- `DatePicker` for date-only selection
- Built-in dayjs adapter

### 2. Prisma Schema Update

Add new `InterviewRound` model and enums to `schema.prisma`:

```prisma
model InterviewRound {
  id              String           @id @default(cuid())
  applicationId   String
  application     Application      @relation(fields: [applicationId], references: [id], onDelete: Cascade)
  roundNumber     Int
  interviewerName String?
  interviewerEmail String?
  type            InterviewType
  scheduledAt     DateTime
  notes           String?          @db.Text
  outcome         InterviewOutcome @default(PENDING)
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt

  @@index([applicationId])
}

enum InterviewType {
  PHONE
  VIDEO
  ONSITE
}

enum InterviewOutcome {
  PENDING
  PASSED
  FAILED
  WITHDRAWN
}
```

Add relation to Application model:
```prisma
model Application {
  // ... existing fields
  interviewRounds InterviewRound[]
}
```

Then run:
```bash
cd server
npx prisma generate
npx prisma db push
```

## Recommended Stack

### Core Technologies (No Changes)

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| React | 19.2.0 | UI Framework | Already current |
| MUI | 7.3.8 | Component Library | Already current |
| Redux Toolkit | 2.11.2 | Client state | Already handles applications |
| React Query | 5.90.21 | Server state | Already handles API caching |
| NestJS | 11.1.14 | Backend | Already handles CRUD |
| Prisma | 6.19.2 | Database ORM | Already in use |
| Zod | 4.3.6 | Validation | Already handles DTOs |

### New Libraries Required

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @mui/x-date-pickers | ^8.27.0 | Date/time selection | Interview scheduling UI |
| dayjs | ^1.11.13 | Date manipulation | Required adapter for MUI Date Pickers |

### Already Available (No New Install)

| Library | Purpose | Status |
|---------|---------|--------|
| @mui/icons-material | Icons for interview types | Already installed |
| @mui/material | Form inputs, cards, dialogs | Already installed |
| @mui/system | Theming | Already installed |

## Installation

```bash
# Client - Date/Time handling
cd client
npm install @mui/x-date-pickers@^8.27.0 dayjs@^1.11.13

# Server - Database update
cd ../server
npx prisma generate
npx prisma db push
```

## Integration Points

### Frontend Architecture

1. **Interview Rounds API** - Create `interviewRoundsApi.ts` using RTK Query pattern:
   - `getInterviews` - GET /applications/:id/interviews
   - `createInterview` - POST /applications/:id/interviews
   - `updateInterview` - PATCH /interviews/:id
   - `deleteInterview` - DELETE /interviews/:id

2. **Interview Form Component** - Use MUI components:
   - `Dialog` + `DialogTitle` + `DialogContent` for modal form
   - `TextField` for interviewer name/email
   - `Select` for interview type (PHONE, VIDEO, ONSITE)
   - `DateTimePicker` for scheduledAt
   - `TextField` multiline for notes
   - `Select` for outcome (PENDING, PASSED, FAILED)

3. **Interview List Component** - Display rounds:
   - `List` + `ListItem` for round display
   - `Chip` for outcome status
   - Icon for interview type
   - Sort by scheduledAt descending

### Backend Architecture

1. **Interview Module** - New NestJS module:
   - `interview-rounds.controller.ts`
   - `interview-rounds.service.ts`
   - `dto/create-interview-round.dto.ts`
   - `dto/update-interview-round.dto.ts`

2. **Validation** - Use existing Zod:
   - Create Zod schemas matching Prisma enums
   - Validate in DTOs with class-validator

3. **Relations** - Already handled:
   - Application -> InterviewRound cascade delete works with existing relation

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| MUI Date Pickers | react-datepicker | If MUI removed from stack |
| dayjs | date-fns | date-fns is larger (70KB vs 2KB) but more functional |
| dayjs | luxon | If complex timezone handling needed |
| MUI TextField | Rich text editor | Only if notes need formatting |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| react-datetime | Unmaintained, React 19 incompatible | MUI X Date Pickers |
| @mui/x-lab-date-pickers | Deprecated package | @mui/x-date-pickers |
| TipTap / Slate.js | Overkill for interview notes | MUI TextField multiline |
| FullCalendar | Heavy (~300KB), over-featured | MUI Date Pickers |
| Any new state library | Redux + React Query sufficient | Existing tools |
| react-big-calendar | Complex, not needed for simple tracking | MUI Date Pickers |

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| @mui/x-date-pickers@^8.27.0 | @mui/material@^7.3.8 | Version 8 = MUI 7 compatible |
| dayjs@^1.11.13 | @mui/x-date-pickers@^8 | Adapter built-in |
| @mui/material@7.3.8 | React 19.2.0 | Full React 19 support |
| Prisma 6.19.2 | PostgreSQL/Supabase | Already configured |

## Implementation Pattern

### DateTimePicker in Dialog Form

```typescript
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import dayjs from 'dayjs';

function InterviewFormDialog({ open, onClose, applicationId }) {
  const [formData, setFormData] = useState({
    roundNumber: 1,
    interviewerName: '',
    interviewerEmail: '',
    type: 'VIDEO',
    scheduledAt: dayjs(),
    notes: '',
    outcome: 'PENDING',
  });

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Dialog open={open} onClose={onClose}>
        <DialogTitle>Schedule Interview</DialogTitle>
        <DialogContent>
          <TextField
            label="Interviewer Name"
            value={formData.interviewerName}
            onChange={(e) => setFormData({...formData, interviewerName: e.target.value})}
            fullWidth
            margin="normal"
          />
          <FormControl fullWidth margin="normal">
            <InputLabel>Type</InputLabel>
            <Select
              value={formData.type}
              label="Type"
              onChange={(e) => setFormData({...formData, type: e.target.value})}
            >
              <MenuItem value="PHONE">Phone</MenuItem>
              <MenuItem value="VIDEO">Video</MenuItem>
              <MenuItem value="ONSITE">On-site</MenuItem>
            </Select>
          </FormControl>
          <DateTimePicker
            label="Scheduled At"
            value={formData.scheduledAt}
            onChange={(value) => setFormData({...formData, scheduledAt: value})}
            slotProps={{ textField: { fullWidth: true, margin: 'normal' } }}
          />
          <TextField
            label="Notes"
            value={formData.notes}
            onChange={(e) => setFormData({...formData, notes: e.target.value})}
            multiline
            rows={3}
            fullWidth
            margin="normal"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>Save</Button>
        </DialogActions>
      </Dialog>
    </LocalizationProvider>
  );
}
```

## Sources

- @mui/x-date-pickers official docs — Date/Time picker integration
- dayjs documentation — Date manipulation
- Prisma Schema — Existing data model
- Current package.json — Verified versions

---

*Stack research for: Interview Tracking v3.4*
*Researched: 2026-03-09*
