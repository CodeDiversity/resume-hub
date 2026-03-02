# Testing Patterns

**Analysis Date:** 2026-03-01

## Test Framework

### Client (React)

**Runner:**
- Vitest 4.0.18
- Config: `/client/vitest.config.ts`

**Assertion Library:**
- Vitest built-in expect
- @testing-library/jest-dom for DOM assertions

**Run Commands:**
```bash
npm run test              # Run all tests (vitest)
npm run test:run          # Run tests once (vitest --run)
```

**Setup File:**
- `/client/src/test/setup.ts` - Configures global mocks

### Server (NestJS)

**Runner:**
- Jest 30.2.0
- Config: `/server/jest.config.js`

**Assertion Library:**
- Jest built-in expect

**Run Commands:**
```bash
npm run test              # Run all tests
npm run test:watch        # Watch mode
npm run test:cov          # Coverage
```

## Test File Organization

### Client

**Location:**
- Co-located with source: `src/features/auth/authSlice.test.ts`
- Component tests: `src/features/auth/components/__tests__/LoginForm.test.tsx`
- Service tests: `src/services/__tests__/auth.test.ts`
- Hook tests: `src/hooks/__tests__/useJDParser.test.tsx`

**Naming:**
- `*.test.ts` for non-React tests (slices, services)
- `*.test.tsx` for React component tests
- Also accepts `*.spec.ts` pattern

### Server

**Location:**
- Co-located in `__tests__` folder within each module
- Example: `/server/src/auth/__tests__/auth.service.spec.ts`

**Naming:**
- `*.spec.ts` pattern required (enforced in jest config: `testRegex: '.*\\.spec\\.ts$'`)

## Test Structure

### Client Test Pattern (Vitest)

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import reducer, { setUser, setToken } from './authSlice';
import type { AuthUser } from '../../services/auth';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
    removeItem: vi.fn((key: string) => { delete store[key]; }),
    clear: vi.fn(() => { store = {}; }),
  };
})();

Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock });

describe('authSlice', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  describe('reducers', () => {
    it('should return the initial state with no stored auth', () => {
      const state = reducer(undefined, { type: 'unknown' });
      expect(state.user).toBeNull();
    });

    it('should handle setUser', () => {
      const user: AuthUser = { id: '1', email: 'test@example.com' };
      const state = reducer(undefined, setUser(user));
      expect(state.user).toEqual(user);
    });
  });
});
```

### Server Test Pattern (Jest)

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '../auth.service';
import { PrismaService } from '../../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';

jest.mock('bcryptjs', () => ({
  genSalt: jest.fn().mockResolvedValue('salt'),
  hash: jest.fn().mockResolvedValue('hashedPassword'),
  compare: jest.fn().mockResolvedValue(true),
}));

describe('AuthService', () => {
  let service: AuthService;
  let mockPrismaUser: { findUnique: jest.Mock; create: jest.Mock };
  let mockJwtService: { sign: jest.Mock };

  const mockUser = {
    id: 'user-123',
    email: 'test@example.com',
    password: 'hashedPassword',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    mockPrismaUser = {
      findUnique: jest.fn(),
      create: jest.fn(),
    };

    mockJwtService = {
      sign: jest.fn().mockReturnValue('mock-jwt-token'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: { user: mockPrismaUser } },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      mockPrismaUser.findUnique.mockResolvedValue(null);
      mockPrismaUser.create.mockResolvedValue(mockUser);

      const result = await service.register({ email: 'test@example.com', password: 'password123' });

      expect(result).toHaveProperty('access_token', 'mock-jwt-token');
      expect(mockPrismaUser.create).toHaveBeenCalled();
    });
  });
});
```

## Mocking

### Client Mocking Patterns

**LocalStorage Mock:**
```typescript
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock });
```

**React Router Mock:**
```typescript
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => vi.fn() };
});
```

### Server Mocking Patterns

**Prisma Mock:**
```typescript
let mockPrismaUser: { findUnique: jest.Mock; create: jest.Mock };
// In provider:
{ provide: PrismaService, useValue: { user: mockPrismaUser } }
```

**External Module Mock:**
```typescript
jest.mock('bcryptjs', () => ({
  genSalt: jest.fn().mockResolvedValue('salt'),
  hash: jest.fn().mockResolvedValue('hashedPassword'),
  compare: jest.fn().mockResolvedValue(true),
}));
```

### What to Mock

- **External APIs:** fetch calls in services
- **Browser APIs:** localStorage, sessionStorage
- **Libraries:** bcryptjs, JWT service
- **Prisma:** Database operations via mock objects

### What NOT to Mock

- React components (test rendered output)
- Redux Toolkit slices (test actual reducers)
- Simple utility functions (test directly)

## Fixtures and Factories

### Client Test Data

```typescript
const mockAnalysis: KeywordAnalysis = {
  keywords: ['react', 'typescript', 'node'],
  responsibilities: ['Managed a team of 5 developers'],
  coverageScore: 60,
  matchedKeywords: ['react', 'typescript'],
  missingKeywords: ['node'],
  bulletSuggestions: ['Demonstrated experience with node'],
};
```

### Server Test Data

```typescript
const mockJob = {
  id: 'job-123',
  company: 'Tech Corp',
  title: 'Software Engineer',
  location: 'San Francisco',
  remoteStatus: 'REMOTE',
  jobDescription: 'Looking for a React developer',
  jobUrl: 'https://example.com/job',
  dateFound: new Date('2024-01-01'),
  userId: 'user-123',
  createdAt: new Date(),
  updatedAt: new Date(),
};
```

**Location:**
- Defined inline in test file
- Reused across test cases via constants

## Coverage

**Client:**
- Vitest configured with v8 provider
- Reporter: text, json, html
- No explicit coverage threshold

**Server:**
- Jest configured with coverage collection
- `collectCoverageFrom: ['**/*.(t|j)s']`
- Coverage directory: `../coverage`

**View Coverage:**
```bash
# Client
npm run test:run -- --coverage

# Server
npm run test:cov
```

## Test Types

### Unit Tests

**Client:**
- Redux slice reducers: `authSlice.test.ts`, `jobsSlice.test.ts`
- Services: `services/__tests__/auth.test.ts`
- Hooks: `hooks/__tests__/useJDParser.test.tsx`

**Server:**
- Service methods: `auth.service.spec.ts`, `jobs.service.spec.ts`

### Integration Tests

- Not explicitly separated
- Service tests mock Prisma to test business logic

### Component Tests (Client)

```typescript
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

it('should render analyze button', () => {
  render(
    <JDParser
      analysis={null}
      loading={false}
      error={null}
      onAnalyze={mockOnAnalyze}
      hasJobDescription={true}
    />
  );
  expect(screen.getByText('Analyze Keywords')).toBeInTheDocument();
});

it('should call onAnalyze when button is clicked', async () => {
  const user = userEvent.setup();
  // ... render component
  await user.click(screen.getByText('Analyze Keywords'));
  expect(mockOnAnalyze).toHaveBeenCalled();
});
```

### E2E Tests

- Not currently implemented in the codebase

## Common Patterns

### Async Testing

```typescript
// Server - async/await with expect().rejects.toThrow()
it('should throw ConflictException if user already exists', async () => {
  mockPrismaUser.findUnique.mockResolvedValue(mockUser);
  await expect(service.register({ email: 'test@example.com', password: 'password' }))
    .rejects.toThrow(ConflictException);
});
```

### Error Testing

```typescript
// Test error states in slices
it('should handle loginFailure', () => {
  const state = reducer(undefined, loginFailure('Login failed'));
  expect(state.user).toBeNull();
  expect(state.error).toBe('Login failed');
});

// Test error UI in components
it('should show error message', () => {
  render(<JDParser ... error="Failed to analyze" />);
  expect(screen.getByText('Failed to analyze')).toBeInTheDocument();
});
```

### Setup/Teardown

```typescript
// Client
beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
});

// Server
beforeEach(async () => {
  // Setup mocks
  jest.clearAllMocks();
});
```

---

*Testing analysis: 2026-03-01*
