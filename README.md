# Resume Hub

A comprehensive resume building and job application tracking app for developers. Build tailored resumes, track applications, and analyze job descriptions for keyword matching — all in one place.

## Features

- **Resume Builder** — Create and manage professional resumes with multiple templates
- **Bullet Library** — Reusable accomplishment bullets that adapt to each job
- **Job Tracking** — Kanban board to track applications across stages (Applied, Phone Screen, Onsite, Offer, Rejected)
- **AI Tailoring** — Paste a job description and get keyword-matched suggestions (requires Ollama)
- **PDF Export** — Export polished resumes with one click
- **Public Resumes** — Share privacy-safe resume links with employers

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Redux Toolkit, Material UI 7, React Router 7 |
| Backend | NestJS 11, PostgreSQL, Prisma 6 |
| Auth | JWT with Passport |
| AI | Ollama (local) — optional |
| PDF | @react-pdf/renderer |
| Testing | Vitest, Playwright (E2E) |

## Prerequisites

- **Node.js** 18+
- **PostgreSQL** 14+
- **npm** 9+
- **Ollama** (optional, for AI features) — [Install guide](https://github.com/ollama/ollama)

## Setup

### 1. Clone and install

```bash
git clone <repository-url>
npm install
```

### 2. Configure environment variables

Copy the example env files and update with your values:

```bash
# Server configuration
cp server/.env.example server/.env
# Edit server/.env with your DATABASE_URL and JWT_SECRET

# Client configuration
cp client/.env.example client/.env
# Edit client/.env if you need custom API URL
```

### 3. Database setup

```bash
cd server
npx prisma migrate dev
npx prisma db seed
```

### 4. Run development servers

From the root directory:

```bash
npm run dev
```

This starts both the client (http://localhost:5173) and server (http://localhost:3000) concurrently.

## Environment Variables

### Server (`server/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `AI_ENABLED` | Enable/disable AI features (Ollama) | `true` |
| `DATABASE_URL` | PostgreSQL connection string | — |
| `PORT` | Server port | `3000` |
| `FRONTEND_URL` | Frontend URL for CORS | `http://localhost:5173` |
| `JWT_SECRET` | Secret for JWT signing | — |
| `OLLAMA_BASE_URL` | Ollama API URL | `http://localhost:11434` |
| `OLLAMA_MODEL` | Ollama model name | `llama2` |

### Client (`client/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_AI_ENABLED` | Enable/disable AI features in UI | `true` |
| `VITE_API_URL` | Backend API URL | `http://localhost:3000` |

### Root (E2E testing)

| Variable | Description | Default |
|----------|-------------|---------|
| `TEST_DATABASE_URL` | Separate test database for Playwright E2E tests | — |

## Available Scripts

From the root directory:

```bash
npm run dev        # Run client + server concurrently
npm run client     # Run client only (http://localhost:5173)
npm run server     # Run server only (http://localhost:3000)
npm run build      # Build client + server for production
npm run lint       # Run ESLint
npm run test:e2e   # Run Playwright E2E tests
```

## Deployment

Resume Hub can be deployed to any Node.js hosting platform (Vercel, Railway, Render, etc.).

### Quick deployment tips

1. Set environment variables on your hosting platform
2. Run `npm run build` to create production builds
3. Configure your database (PostgreSQL) and update `DATABASE_URL`
4. For AI features, ensure Ollama is available or disable with `AI_ENABLED=false`

See `.env.example` files for all required configuration.

## License

Private — all rights reserved.
