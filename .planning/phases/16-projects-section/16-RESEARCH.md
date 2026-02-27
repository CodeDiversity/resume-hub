# Phase 16: Projects Section - Research

**Researched:** 2026-02-27
**Domain:** NestJS + Prisma Backend + React/MUI Frontend
**Confidence:** HIGH

## Summary

Phase 16 implements the Projects Section for resumes, allowing users to add, edit, and delete project entries. This phase follows the same pattern established by Phase 13 (Database Foundation) and Phase 14 (Work History UI). The Projects model requires fields for name, description, dates, URL, and highlights (similar to resume bullet points). The implementation will create a new Prisma model, CRUD APIs, and frontend UI components mirroring the work-history implementation.

**Primary recommendation:** Follow the exact patterns from WorkHistory - new Project model in Prisma schema, server module with CRUD endpoints, client feature folder with service and components. The main difference is the field structure (URL and highlights array instead of company/location).

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| PROJ-01 | User can add projects section to resume with project name, description, dates, URL, highlights | WorkHistory model pattern + new fields (url, highlights) |
| PROJ-02 | User can edit project entries | Update DTO + PATCH endpoint pattern from WorkHistory |
| PROJ-03 | User can delete project entries | DELETE endpoint + frontend confirmation pattern |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| NestJS | ^11.1.14 | Backend framework | Already in project |
| Prisma | ^6.19.2 | ORM | Already in use |
| React | 19.2.0 | Frontend framework | Already in project |
| @mui/material | 7.3.8 | UI components | Already in project |
| @tanstack/react-query | 5.90.21 | Data fetching | Already installed |

### Supporting
All required libraries already in project - no new installations needed.

## Architecture Patterns

### Recommended Project Structure

```
server/src/
├── projects/                    # NEW MODULE (follows work-history pattern)
│   ├── dto/
│   │   ├── create-project.dto.ts
│   │   └── update-project.dto.ts
│   ├── projects.controller.ts
│   ├── projects.module.ts
│   └── projects.service.ts

client/src/
├── services/
│   └── projects.ts              # NEW (follows workHistory.ts pattern)
├── features/
│   └── projects/
│       ├── components/
│       │   ├── ProjectCard.tsx   # NEW (follows WorkHistoryCard.tsx)
│       │   ├── ProjectForm.tsx   # NEW (follows WorkHistoryForm.tsx)
│       │   └── ProjectList.tsx   # NEW (follows WorkHistoryList.tsx)
│       └── ProjectsPage.tsx     # NEW (follows WorkHistoryPage.tsx)
```

### Pattern 1: Project Model (Prisma)

**What:** Prisma schema model for project entries

**When to use:** For resume project entries with name, description, dates, URL, and highlights

**Example:**
```prisma
// Add to schema.prisma
model Project {
  id          String   @id @default(cuid())
  name        String
  description String?  @db.Text
  startDate   DateTime
  endDate     DateTime?
  url         String?
  highlights  String[] // Array of bullet points
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([userId])
}

// Update User model to include projects
model User {
  // ... existing fields
  projects Project[]
}
```

### Pattern 2: CRUD Controller (Following WorkHistory)

**What:** Standard NestJS controller for CRUD operations

**When to use:** For all project endpoints

**Example:**
```typescript
@Controller('projects')
@UseGuards(JwtAuthGuard)
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Request() req: any, @Body() dto: CreateProjectDto) {
    return this.projectsService.create(req.user.id, dto);
  }

  @Get()
  async findAll(@Request() req: any) {
    return this.projectsService.findAll(req.user.id);
  }

  @Get(':id')
  async findOne(@Request() req: any, @Param('id') id: string) {
    return this.projectsService.findOne(id, req.user.id);
  }

  @Patch(':id')
  async update(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateProjectDto) {
    return this.projectsService.update(id, req.user.id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Request() req: any, @Param('id') id: string) {
    return this.projectsService.remove(id, req.user.id);
  }
}
```

### Pattern 3: Highlights as String Array

**What:** Project highlights stored as String[] in Prisma

**When to use:** For bullet points under each project

**Implementation notes:**
- Prisma supports `String[]` natively for PostgreSQL
- Frontend displays as list of bullet points
- CRUD operations work on individual highlights (add/remove)

### Pattern 4: Project Card (Following WorkHistoryCard)

**What:** MUI Card component for displaying project entries

**When to use:** For project list display

**Key differences from WorkHistoryCard:**
- Primary info: Project name + description preview
- URL displayed as clickable link
- Highlights shown as bullet list (hidden in collapsed state)
- No location field

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Date parsing | Manual string parsing | `new Date()` or class-validator `@IsDateString()` | Type safety |
| URL validation | Custom regex | class-validator `@IsUrl()` | Built-in validation |
| Array updates | Manual array manipulation | Prisma connect/disconnect | Consistent with highlights |
| Auth headers | Manual token handling | getAuthHeaders() pattern | Already in workHistory.ts |

## Common Pitfalls

### Pitfall 1: Highlights Array Not Updating
**What goes wrong:** Adding/removing highlights doesn't persist correctly
**Why it happens:** Incorrect Prisma array update syntax
**How to avoid:** Use `set: []` for replacing, push pattern for adding

### Pitfall 2: URL Field Validation
**What goes wrong:** Invalid URLs accepted
**Why it happens:** Skipping @IsUrl() validation
**How to avoid:** Add @IsUrl() decorator, make optional with @IsOptional()

### Pitfall 3: Description Too Long
**What goes wrong:** Very long descriptions break UI layout
**Why it happens:** No max length on description field
**How to avoid:** Add @MaxLength(5000) in DTO, truncate in collapsed card view

### Pitfall 4: Date Format for Highlights
**What goes wrong:** End date "Present" handling inconsistent
**Why it happens:** Different from WorkHistory approach
**How to avoid:** Use same pattern: nullable endDate, checkbox for "Currently working"

## Code Examples

### DTO: CreateProjectDto
```typescript
import { IsString, IsOptional, IsDateString, IsArray, IsUrl, MaxLength } from 'class-validator';

export class CreateProjectDto {
  @IsString()
  @MaxLength(255)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @IsDateString()
  startDate: string;

  @IsOptional()
  @IsDateString()
  endDate?: string | null; // Null for "In Progress"

  @IsOptional()
  @IsUrl()
  @MaxLength(2048)
  url?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(500, { each: true })
  highlights?: string[];
}
```

### API Service (projects.ts)
```typescript
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface Project {
  id: string;
  name: string;
  description?: string;
  startDate: string;
  endDate?: string | null;
  url?: string;
  highlights?: string[];
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectDto {
  name: string;
  description?: string;
  startDate: string;
  endDate?: string | null;
  url?: string;
  highlights?: string[];
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function getProjects(): Promise<Project[]> {
  const response = await fetch(`${API_BASE}/projects`, {
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to fetch' }));
    throw new Error(error.message || 'Failed to fetch projects');
  }
  return response.json();
}

export async function createProject(data: CreateProjectDto): Promise<Project> {
  const response = await fetch(`${API_BASE}/projects`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to create' }));
    throw new Error(error.message || 'Failed to create project');
  }
  return response.json();
}

export async function updateProject(id: string, data: Partial<CreateProjectDto>): Promise<Project> {
  const response = await fetch(`${API_BASE}/projects/${id}`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to update' }));
    throw new Error(error.message || 'Failed to update project');
  }
  return response.json();
}

export async function deleteProject(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/projects/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to delete' }));
    throw new Error(error.message || 'Failed to delete project');
  }
}
```

### Project Card Component
```tsx
import { useState } from 'react';
import {
  Box, Typography, IconButton, Card, CardContent,
  CardActions, Collapse, Link
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import LinkIcon from '@mui/icons-material/Link';
import type { Project } from '../../services/projects';

interface ProjectCardProps {
  project: Project;
  onEdit: (project: Project) => void;
  onDelete: (id: string) => void;
}

export default function ProjectCard({ project, onEdit, onDelete }: ProjectCardProps) {
  const [expanded, setExpanded] = useState(false);

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return 'Present';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });
  };

  const dateRange = () => {
    const start = formatDate(project.startDate);
    const end = formatDate(project.endDate);
    return `${start} - ${end}`;
  };

  return (
    <Card sx={{ mb: 2, boxShadow: 2, borderRadius: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {project.name}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {dateRange()}
            </Typography>
            {project.url && (
              <Link
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}
              >
                <LinkIcon sx={{ fontSize: 16 }} />
                <Typography variant="body2">Project Link</Typography>
              </Link>
            )}
          </Box>
          <IconButton onClick={() => setExpanded(!expanded)}>
            <ExpandMoreIcon sx={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: '0.3s' }} />
          </IconButton>
        </Box>
      </CardContent>

      <Collapse in={expanded}>
        <CardContent sx={{ pt: 0 }}>
          {project.description && (
            <Typography variant="body2" sx={{ mt: 1 }}>
              {project.description}
            </Typography>
          )}
          {project.highlights && project.highlights.length > 0 && (
            <Box component="ul" sx={{ mt: 1, pl: 2 }}>
              {project.highlights.map((highlight, index) => (
                <Typography component="li" variant="body2" key={index}>
                  {highlight}
                </Typography>
              ))}
            </Box>
          )}
        </CardContent>
      </Collapse>

      <CardActions>
        <IconButton size="small" onClick={() => onEdit(project)}>
          <EditIcon fontSize="small" />
        </IconButton>
        <IconButton size="small" onClick={() => onDelete(project.id)} color="error">
          <DeleteIcon fontSize="small" />
        </IconButton>
      </CardActions>
    </Card>
  );
}
```

### Project Form with Highlights
```tsx
import { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Box, FormControlLabel, Checkbox, Typography, IconButton
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import type { Project, CreateProjectDto } from '../../services/projects';

interface ProjectFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateProjectDto) => Promise<void>;
  project?: Project | null;
}

export default function ProjectForm({ open, onClose, onSubmit, project }: ProjectFormProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isCurrent, setIsCurrent] = useState(false);
  const [url, setUrl] = useState('');
  const [highlights, setHighlights] = useState<string[]>(['']);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    if (project) {
      setName(project.name);
      setDescription(project.description || '');
      setStartDate(project.startDate.split('T')[0]);
      setEndDate(project.endDate ? project.endDate.split('T')[0] : '');
      setIsCurrent(!project.endDate);
      setUrl(project.url || '');
      setHighlights(project.highlights?.length ? project.highlights : ['']);
    } else {
      setName(''); setDescription(''); setStartDate('');
      setEndDate(''); setIsCurrent(false); setUrl('');
      setHighlights(['']);
    }
    setApiError('');
  }, [project, open]);

  const handleAddHighlight = () => {
    setHighlights([...highlights, '']);
  };

  const handleRemoveHighlight = (index: number) => {
    setHighlights(highlights.filter((_, i) => i !== index));
  };

  const handleHighlightChange = (index: number, value: string) => {
    const updated = [...highlights];
    updated[index] = value;
    setHighlights(updated);
  };

  const handleSubmit = async () => {
    if (!name.trim() || !startDate) return;

    setSubmitting(true);
    setApiError('');
    try {
      const data: CreateProjectDto = {
        name: name.trim(),
        description: description.trim() || undefined,
        startDate: new Date(startDate).toISOString(),
        endDate: isCurrent ? null : (endDate ? new Date(endDate).toISOString() : null),
        url: url.trim() || undefined,
        highlights: highlights.filter(h => h.trim()).length > 0
          ? highlights.filter(h => h.trim())
          : undefined,
      };
      await onSubmit(data);
      onClose();
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'Failed to save');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{project ? 'Edit Project' : 'Add Project'}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField
            label="Project Name"
            fullWidth required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., E-commerce Platform"
          />
          <TextField
            label="Description"
            multiline
            rows={3}
            fullWidth
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description of the project"
          />
          <TextField
            label="Start Date"
            type="date"
            fullWidth required
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={isCurrent}
                onChange={(e) => setIsCurrent(e.target.checked)}
              />
            }
            label="Currently working on this project"
          />
          {!isCurrent && (
            <TextField
              label="End Date"
              type="date"
              fullWidth
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          )}
          <TextField
            label="Project URL"
            fullWidth
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://github.com/username/project"
          />

          {/* Highlights Section */}
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="subtitle2">Highlights</Typography>
              <Button size="small" startIcon={<AddIcon />} onClick={handleAddHighlight}>
                Add Highlight
              </Button>
            </Box>
            {highlights.map((highlight, index) => (
              <Box key={index} sx={{ display: 'flex', gap: 1, mb: 1 }}>
                <TextField
                  fullWidth
                  size="small"
                  value={highlight}
                  onChange={(e) => handleHighlightChange(index, e.target.value)}
                  placeholder="Key achievement or feature"
                />
                {highlights.length > 1 && (
                  <IconButton size="small" onClick={() => handleRemoveHighlight(index)}>
                    <DeleteIcon />
                  </IconButton>
                )}
              </Box>
            ))}
          </Box>

          {apiError && (
            <Typography color="error" variant="body2">
              {apiError}
            </Typography>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!name.trim() || !startDate || submitting}
        >
          {submitting ? 'Saving...' : project ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
```

## Open Questions

1. **Should projects have date overlap validation?**
   - What we know: WorkHistory has date overlap validation
   - What's unclear: Projects could have overlapping dates (multiple concurrent projects)
   - Recommendation: No validation - allow concurrent projects (different from work history)

2. **Should highlights be their own entity or string array?**
   - What we know: Simple string[] works for storage
   - What's unclear: Will highlights need tagging later?
   - Recommendation: String[] for MVP, can refactor to separate entity later if needed

3. **Should URL be clickable in collapsed state?**
   - What we know: User decision not made
   - What's unclear: Card design preference
   - Recommendation: Show icon only in collapsed, full link in expanded

## Sources

### Primary (HIGH confidence)
- `/Users/michaelrobert/Documents/GitHub/resume-hub/server/prisma/schema.prisma` - Existing WorkHistory model
- `/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/work-history/` - Backend CRUD patterns
- `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/services/workHistory.ts` - Frontend service pattern
- `/bert/Documents/GUsers/michaelroitHub/resume-hub/client/src/features/work-history/` - Frontend component patterns

### Secondary (MEDIUM confidence)
- NestJS documentation for controller/service patterns
- MUI v7 documentation for component APIs

## Metadata

**Confidence breakdown:**
- Standard Stack: HIGH - All libraries already in project
- Architecture: HIGH - Direct patterns from WorkHistory implementation
- Pitfalls: HIGH - Based on existing codebase

**Research date:** 2026-02-27
**Valid until:** 2026-03-27 (30 days - stable stack)
