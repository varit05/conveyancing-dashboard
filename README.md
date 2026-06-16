# Conveyancing Dashboard

A customer-facing dashboard for property buyers to track the progress of their conveyancing case. Built with React, TypeScript, Tailwind CSS, and Vite.

## What This Is

This is a buyer-facing dashboard that transforms raw conveyancing data (case details, tasks, events) into a clear, visual interface. It includes:

- **Case Overview** — Property details, key dates, progress, and contacts
- **Task Progress** — Category-based progress tracking with dependency graph visualization
- **Timeline** — Chronological event log with milestones
- **Financial Summary** — Pie and bar charts showing cost breakdown
- **AI Chatbot** — LLM-powered chatbot (Ollama/OpenAI) that provides intelligent insights based on case context

## How to Run

### Docker (Recommended)

```bash
docker compose up --build
```

The dashboard will be available at `http://localhost:8080`, and the backend API at `http://localhost:8000`.

### Local Development

#### Frontend
```bash
cd apps/client-app
pnpm install
pnpm dev
```
The app will be available at `http://localhost:3000`. Set `VITE_API_BASE_URL=http://localhost:8000` to connect to the backend.

#### Backend
```bash
cd apps/backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python main.py
```
The backend will be available at `http://localhost:8000`.

## Project Structure

```
├── apps/client-app/    # React Frontend
├── apps/backend/       # FastAPI Backend (AI Service)
│   └── Dockerfile      # Backend production build
├── Dockerfile          # Frontend production build
├── docker-compose.yml  # Full stack orchestration
├── nginx.conf          # Nginx config for SPA routing
├── .dockerignore
├── .gitignore
└── tasks.md
```

## API Keys / Environment Variables

- `OPENAI_API_KEY`: Required for OpenAI fallback.
- `OPENAI_MODEL`: OpenAI model name (default: `gpt-4o-mini`).
- `OLLAMA_HOST`: URL for local Ollama instance (default: `http://localhost:11434`).
- `OLLAMA_MODEL`: Ollama model name (default: `llama3.2`).
- `LLM_TIMEOUT`: Request timeout in seconds (default: `60`).
- `LOG_LEVEL`: Logging verbosity level (default: `INFO`).

## Assumptions & Trade-offs

1.  **LLM-powered Chatbot**:
    - **Decision**: Implemented a FastAPI backend that proxies queries to either a local Ollama instance (primary) or OpenAI (fallback).
    - **Trade-off**: Requires a running LLM service, but provides much richer, context-aware answers compared to a rule-based system.
2.  **Data Persistence & State**:
    - **Decision**: Data is loaded from static JSON files via `repositories`.
    - **Trade-off**: This avoids the complexity of a backend/database for this exercise but means changes are not persisted. I chose this to focus on the **frontend domain modeling** and **UI/UX** aspects requested in the brief.
3.  **Build-time Data Mirroring**:
    - **Decision**: Data files are mirrored into `src/data-files/` inside the client app.
    - **Trade-off**: Vite requires assets to be within `src` or `public` to be bundled effectively. Mirroring ensures the app works "out of the box" without requiring the build system to reference external directories.
4.  **Visualization Tools**:
    - **Decision**: Used `@xyflow/react` (React Flow) for the task graph and `recharts` for financials.
    - **Trade-off**: These libraries add to the bundle size, but they provide a far superior user experience for complex data (interactive nodes, responsive charts) compared to custom-built SVG solutions within a limited timeframe.
5.  **Component Scoping**:
    - **Decision**: Features like the `Chatbot` and `TaskDependencyGraph` are colocated within the `CaseDetail` page folder.
    - **Trade-off**: This prioritizes "Screaming Architecture" where the folder structure reflects the product features. It makes the code easier to navigate for a specific page but would require moving to `src/components/shared` if these features were needed across different parts of the app.

## Ideas for More Time

1. **Document-aware chatbot**: Enable the chatbot to reference uploaded documents (searches, contracts) for context-aware answers based on case files
2. **Real-time updates**: WebSocket integration for live case updates
3. **Push notifications**: Email/SMS alerts for milestones and status changes
4. **Document viewer**: In-app document preview for contracts, search results, etc.
5. **Multi-language support**: i18n for non-English speakers
6. **Accessibility**: WCAG 2.1 AA compliance
7. **Mobile app**: React Native version for iOS/Android
8. **Analytics dashboard**: Track case duration, cost trends, and performance metrics
