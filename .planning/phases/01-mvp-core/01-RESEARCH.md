# Phase 1: MVP Core - Research

**Researched:** 2026-02-22
**Domain:** Full-stack web application (NestJS + React + Prisma)
**Confidence:** HIGH

## Summary

Phase 1 implements the core MVP features for Resume Hub: authentication, bullet library management, job capture, JD parsing, resume assembly, and application tracking. The stack is already determined (Vite + React client, NestJS + Prisma server from Phase 00.1). This research identifies the additional libraries needed, architecture patterns, and common pitfalls for implementing these features.

**Primary recommendation:** Use @nestjs/passport + passport-jwt for authentication, @tanstack/react-query for client data management, @dnd-kit for drag-and-drop, and @react-pdf/renderer for PDF generation. Implement JWT-based authentication with bcrypt for password hashing.

## User Constraints

This phase has no CONTEXT.md - all decisions are based on the phase requirements and standard stack patterns.

## Standard Stack

### Core Dependencies to Add

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @nestjs/passport | ^11.x | Passport integration for NestJS | Official NestJS passport module, standard auth pattern |
| @nestjs/jwt | ^11.x | JWT token generation/verification | Official NestJS JWT module |
| passport | ^0.7.x | Authentication framework | Industry standard for Node.js |
| passport-jwt | ^4.x | JWT strategy for Passport | Standard JWT bearer token strategy |
| bcryptjs | ^2.4.x | Password hashing | Pure JS bcrypt, no native deps needed |
| @nestjs/config | ^11.x | Configuration management | Official NestJS config module |

### Client Dependencies to Add

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @tanstack/react-query | ^5.x | Server state management | All data fetching/caching |
| @dnd-kit/core | ^6.x | Drag and drop | Resume bullet reordering |
| @dnd-kit/sortable | ^8.x | Sortable lists | Bullet list reordering |
| @dnd-kit/utilities | ^3.x | Drag utilities | Supporting dnd-kit |
| @react-pdf/renderer | ^4.x | PDF generation | Resume export |
| @types/bcryptjs | latest | TypeScript types | Server-side only |

### Already Available (from Phase 00.1)

| Library | Version | Purpose |
|---------|---------|---------|
| @nestjs/common | ^11.x | NestJS core |
| @nestjs/core | ^11.x | NestJS core |
| @nestjs/platform-express | ^11.x | Express adapter |
| @prisma/client | ^6.x | Database ORM |
| prisma | ^6.x | Prisma CLI |
| react | ^19.x | React |
| react-router-dom | ^7.x | Client routing |
| @mui/material | ^7.x | UI components |

**Installation:**

```bash
# Server
npm install @nestjs/passport @nestjs/jwt passport passport-jwt bcryptjs @nestjs/config
npm install -D @types/bcryptjs

# Client
npm install @tanstack/react-query @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities @react-pdf/renderer
```

## Architecture Patterns

### Recommended Project Structure

```
server/src/
├── auth/
│   ├── auth.module.ts
│   ├── auth.service.ts
│   ├── auth.controller.ts
│   ├── strategies/
│   │   └── jwt.strategy.ts
│   ├── guards/
│   │   └── jwt-auth.guard.ts
│   └── dto/
│       ├── login.dto.ts
│       └── register.dto.ts
├── users/
│   ├── users.module.ts
│   ├── users.service.ts
│   └── users.controller.ts
├── bullets/
│   ├── bullets.module.ts
│   ├── bullets.service.ts
│   ├── bullets.controller.ts
│   └── dto/
├── jobs/
│   ├── jobs.module.ts
│   ├── jobs.service.ts
│   ├── jobs.controller.ts
│   └── dto/
├── applications/
│   ├── applications.module.ts
│   ├── applications.service.ts
│   └── applications.controller.ts
└── parser/
    ├── parser.service.ts   # JD parsing logic
    └── parser.controller.ts
```

```
client/src/
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   └── RegisterForm.tsx
│   ├── bullets/
│   │   ├── BulletLibrary.tsx
│   │   ├── BulletCard.tsx
│   │   └── BulletForm.tsx
│   ├── jobs/
│   │   ├── JobList.tsx
│   │   ├── JobCard.tsx
│   │   └── JobForm.tsx
│   ├── parser/
│   │   └── JDParser.tsx
│   ├── resume/
│   │   ├── ResumeBuilder.tsx
│   │   ├── BulletSelector.tsx
│   │   └── ResumePreview.tsx
│   └── tracker/
│       ├── ApplicationKanban.tsx
│       └── ApplicationList.tsx
├── hooks/
│   ├── useAuth.ts
│   ├── useBullets.ts
│   ├── useJobs.ts
│   └── useApplications.ts
├── services/
│   ├── auth.ts
│   ├── bullets.ts
│   ├── jobs.ts
│   └── api.ts  # Already exists
└── pages/
    ├── Login.tsx
    ├── Dashboard.tsx
    ├── BulletLibrary.tsx
    ├── Jobs.tsx
    ├── JobDetail.tsx
    └── Applications.tsx
```

### Pattern 1: JWT Authentication Flow

**What:** Stateless JWT-based authentication with Bearer tokens
**When to use:** All authenticated endpoints
**Implementation:**

```typescript
// server/src/auth/strategies/jwt.strategy.ts
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'your-secret-key',
    });
  }

  async validate(payload: any) {
    return { userId: payload.sub, email: payload.email };
  }
}

// server/src/auth/guards/jwt-auth.guard.ts
import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
```

### Pattern 2: Prisma Service with User Relation

**What:** Extend PrismaClient with lifecycle hooks, create user model with relation to all user data
**When to use:** All database operations

```typescript
// server/src/prisma/prisma.service.ts (already exists - verify it has lifecycle hooks)
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

### Pattern 3: React Query Data Layer

**What:** Centralized server state with TanStack Query
**When to use:** All API data fetching

```typescript
// client/src/main.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

// Wrap app with QueryClientProvider
```

### Pattern 4: Protected Route Wrapper

**What:** HOC or component that checks auth state before rendering
**When to use:** All authenticated pages

```typescript
// client/src/components/auth/ProtectedRoute.tsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <Loading />;
  if (!isAuthenticated) return <Navigate to="/login" />;

  return <>{children}</>;
}
```

### Pattern 5: Drag-and-Drop Bullet Reordering

**What:** Use @dnd-kit for sortable bullet lists
**When to use:** Resume assembly bullet reordering

```typescript
// Simplified pattern from @dnd-kit docs
import { DndContext, closestCenter } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

function BulletReorderList({ bullets, onReorder }) {
  return (
    <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={bullets} strategy={verticalListSortingStrategy}>
        {bullets.map(bullet => <SortableBullet key={bullet.id} bullet={bullet} />)}
      </SortableContext>
    </DndContext>
  );
}
```

### Anti-Patterns to Avoid

- **Storing JWT in localStorage:** Vulnerable to XSS. Use httpOnly cookies instead (requires backend changes)
- **Client-side auth only:** Always validate JWT on server
- **Mutating query cache directly:** Use React Query's optimistic update pattern properly
- **Inline styles in React PDF:** Use @react-pdf/stylesheet API

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Authentication | Custom JWT handling | @nestjs/passport + passport-jwt | Handles token extraction, validation, error handling |
| Password storage | Custom hashing | bcryptjs | Industry standard, adaptive cost factor |
| PDF generation | Canvas/html-to-pdf | @react-pdf/renderer | Native PDF, consistent rendering |
| Data fetching | useEffect + fetch | @tanstack/react-query | Caching, deduping, background updates |
| Drag and drop | Native HTML5 DnD | @dnd-kit | Accessible, mobile support, collision detection |
| JWT signing | Manual token creation | @nestjs/jwt | Expiration, payload serialization |
| Config management | process.env everywhere | @nestjs/config | Type safety, validation, environment files |

**Key insight:** Authentication and PDF generation are deceptively complex. JWT requires proper expiration, refresh logic, and security considerations. PDF generation from HTML is inconsistent across browsers; @react-pdf provides native rendering.

## Common Pitfalls

### Pitfall 1: JWT Token Not Included in Requests
**What goes wrong:** API requests fail with 401 after successful login
**Why it happens:** Not adding Authorization header with Bearer token to client requests
**How to avoid:** Create an API client wrapper that automatically adds the token from localStorage/cookie
**Warning signs:** Login succeeds but subsequent requests fail

### Pitfall 2: Prisma Transaction Race Conditions
**What goes wrong:** Data inconsistency when creating related records (bullet + tags)
**Why it happens:** Not using $transaction for multi-step operations
**How to avoid:** Wrap related creates in prisma.$transaction
```typescript
await this.prisma.$transaction([
  this.prisma.bullet.create({ data: bulletData }),
  this.prisma.bulletTag.createMany({ data: tagsData }),
]);
```

### Pitfall 3: React Query Cache Stale After Mutations
**What goes wrong:** UI shows old data after create/update/delete
**Why it happens:** Query cache not invalidated after mutations
**How to avoid:** Use queryClient.invalidateQueries after mutations
```typescript
const mutation = useMutation({
  mutationFn: createBullet,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['bullets'] });
  },
});
```

### Pitfall 4: React PDF Styles Not Applied
**What goes wrong:** PDF renders without expected styling
**Why it happens:** Using CSS-in-JS or inline styles instead of @react-pdf StyleSheet.create()
**How to avoid:** Use react-pdf's StyleSheet API
```typescript
import { StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: { padding: 30 },
  text: { fontSize: 12 },
});
```

### Pitfall 5: Drag-and-Drop Not Accessible
**What goes wrong:** Keyboard users cannot reorder bullets
**Why it happens:** Not implementing keyboard handlers for dnd-kit
**How to avoid:** Use dnd-kit's built-in keyboard sensors and Sortable strategy

### Pitfall 6: Password Not Validated
**What goes wrong:** Users can set weak passwords
**Why it happens:** No password validation on registration
**How to avoid:** Use class-validator decorators (@MinLength, @IsStrongPassword)

## Code Examples

### Server: Auth Controller with Register/Login

```typescript
// server/src/auth/auth.controller.ts
import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }
}
```

### Server: Auth Service with bcrypt + JWT

```typescript
// server/src/auth/auth.service.ts
import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        password: hashedPassword,
      },
    });

    return this.generateToken(user);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user || !await bcrypt.compare(dto.password, user.password)) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.generateToken(user);
  }

  private generateToken(user: any) {
    const payload = { sub: user.id, email: user.email };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
```

### Client: React Query Hook for Bullets

```typescript
// client/src/hooks/useBullets.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bulletsApi } from '@/services/api';

export function useBullets() {
  return useQuery({
    queryKey: ['bullets'],
    queryFn: bulletsApi.getAll,
  });
}

export function useBullet(id: string) {
  return useQuery({
    queryKey: ['bullets', id],
    queryFn: () => bulletsApi.getById(id),
  });
}

export function useCreateBullet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: bulletsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bullets'] });
    },
  });
}

export function useUpdateBullet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      bulletsApi.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['bullets'] });
      queryClient.invalidateQueries({ queryKey: ['bullets', id] });
    },
  });
}

export function useDeleteBullet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: bulletsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bullets'] });
    },
  });
}
```

### Client: API Service with Auth Header

```typescript
// client/src/services/api.ts
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function getAuthHeader(): HeadersInit {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const bulletsApi = {
  getAll: async () => {
    const res = await fetch(`${API_BASE}/bullets`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Failed to fetch bullets');
    return res.json();
  },
  // ... other methods
};
```

### PDF Resume Generation

```typescript
// client/src/components/resume/ResumePDF.tsx
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: { padding: 30 },
  header: { fontSize: 18, marginBottom: 10 },
  section: { marginBottom: 10 },
  bullet: { fontSize: 10, marginBottom: 4 },
});

export function ResumePDF({ data }: { data: ResumeData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View>
          <Text style={styles.header}>{data.name}</Text>
          <Text>{data.email} | {data.phone}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.header}>Experience</Text>
          {data.bullets.map((bullet, i) => (
            <Text key={i} style={styles.bullet}>• {bullet.text}</Text>
          ))}
        </View>
      </Page>
    </Document>
  );
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Redux for server state | TanStack Query | 2020+ | Less boilerplate, better caching |
| HTML2Canvas + jsPDF | @react-pdf/renderer | 2019+ | Native PDF, consistent rendering |
| react-beautiful-dnd | @dnd-kit | 2022+ | More accessible, modular |
| LocalStorage for JWT | httpOnly cookies | 2020+ | XSS protection |
| REST only | REST + specialized endpoints | Ongoing | JDParser may need specialized parsing endpoints |

**Deprecated/outdated:**
- `react-beautiful-dnd`: No longer maintained, use @dnd-kit
- Redux Query / RTK Query vs TanStack Query: Either acceptable, TanStack Query has larger ecosystem
- class-validator without class-transformer: Use both together for DTO validation

## Open Questions

1. **JD Parser Implementation**
   - What we know: Need to extract keywords, responsibilities, calculate coverage score
   - What's unclear: Will simple regex/NLP suffice, or need external API?
   - Recommendation: Start with keyword extraction using natural JS (stopwords removal, frequency analysis). Only add external API if coverage scoring is insufficient.

2. **User Session Storage**
   - What we know: Need to store JWT somewhere on client
   - What's unclear: localStorage (simpler) vs httpOnly cookies (more secure)
   - Recommendation: Start with localStorage for MVP speed. Migrate to httpOnly cookies in Phase 2 if needed.

3. **PDF Generation Location**
   - What we know: Can generate on client or server
   - What's unclear: Server-side allows consistent rendering, client-side simpler
   - Recommendation: Client-side with @react-pdf for MVP. Server-side PDF generation can be added if client rendering proves inconsistent across browsers.

## Sources

### Primary (HIGH confidence)
- https://github.com/nestjs/passport - @nestjs/passport installation and basic usage
- https://github.com/nestjs/jwt - @nestjs/jwt API and configuration
- https://www.prisma.io/nestjs - Prisma service integration patterns
- https://react-pdf.org/ - React PDF components and styling
- https://dndkit.com/ - Drag and drop core concepts
- https://tanstack.com/query/latest - React Query v5 features

### Secondary (MEDIUM confidence)
- https://github.com/dcodeIO/bcrypt.js - bcryptjs API for password hashing

### Tertiary (LOW confidence)
- Various WebSearch results about NestJS auth patterns (verified against official docs)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All libraries are official/industry standard with verified docs
- Architecture: HIGH - Patterns match NestJS and React ecosystems
- Pitfalls: MEDIUM - Common patterns verified, some are assumption-based

**Research date:** 2026-02-22
**Valid until:** 2026-03-22 (30 days for stable stack)
