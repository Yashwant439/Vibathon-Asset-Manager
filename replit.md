# Workspace

## Overview

DevMentor AI — An offline AI developer coaching app built as a hackathon project. VS Code-inspired 3-panel layout with a multi-agent AI system that teaches real-world software engineering.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Zustand + react-markdown + framer-motion

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   │   └── src/
│   │       ├── agents/     # AI agent logic (intentDetector, responses)
│   │       └── routes/     # health, mentor, sessions routes
│   └── devmentor/          # React frontend (VS Code-like IDE)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/
│           └── sessions.ts # sessions + messages tables
```

## DevMentor AI Features

### Multi-Agent System
7 AI agents with automatic intent detection:
1. **Code Explainer** — Explains code logic, patterns, best practices
2. **Debugging Agent** — Analyzes errors and stack traces
3. **API Integration Mentor** — Step-by-step API integration guides
4. **Project Builder** — Guides building projects from scratch
5. **Repo Explainer** — Explains GitHub repo structure
6. **System Design Mentor** — Architecture patterns and design
7. **Error Simulator** — Simulates CORS, rate limits, auth errors

### API Endpoints
- `POST /api/mentor/chat` — Multi-agent chat with auto-routing
- `POST /api/mentor/analyze-code` — Code analysis
- `POST /api/mentor/debug` — Debug error messages
- `POST /api/mentor/simulate-error` — Error simulation (cors, rate_limit, auth, env_variable, network_timeout, 404_not_found, 500_server_error)
- `POST /api/mentor/architecture` — Generate architecture diagram data
- `GET/POST /api/sessions` — Session management
- `GET/DELETE /api/sessions/:id` — Session operations
- `POST /api/sessions/:id/messages` — Add messages to sessions

### Database Schema
- `sessions` — Chat sessions with title and timestamps
- `messages` — Messages with role, content, agentType, agentName

## Packages

### `artifacts/api-server` (`@workspace/api-server`)
- Entry: `src/index.ts`
- Agents: `src/agents/intentDetector.ts`, `src/agents/responses.ts`
- Routes: health, mentor, sessions

### `artifacts/devmentor` (`@workspace/devmentor`)
- VS Code-inspired dark IDE frontend
- 3-panel layout: file explorer, code editor, AI chat
- Packages: zustand, react-markdown, framer-motion, @xyflow/react, date-fns

### `lib/db` (`@workspace/db`)
- Schema: sessions + messages tables
- Push: `pnpm --filter @workspace/db run push`

### `lib/api-spec` (`@workspace/api-spec`)
- Codegen: `pnpm --filter @workspace/api-spec run codegen`
