# Conveyancing Dashboard

A customer-facing dashboard for property buyers to track the progress of their conveyancing case. Built with React, TypeScript, Tailwind CSS, and Vite.

## What This Is

This is a buyer-facing dashboard that transforms raw conveyancing data (case details, tasks, events) into a clear, visual interface. It includes:

- **Case Overview** — Property details, key dates, progress, and contacts
- **Task Progress** — Category-based progress tracking with dependency graph visualization
- **Timeline** — Chronological event log with milestones
- **Financial Summary** — Pie and bar charts showing cost breakdown
- **AI Chatbot** — Rule-based chatbot that explains the case in plain English

## How to Run

### Local Development

```bash
cd apps/client-app
pnpm install
pnpm dev
```

The app will be available at `http://localhost:3000`.

### Production Build

```bash
cd apps/client-app
pnpm build
pnpm preview
```

### Docker

```bash
docker compose up --build
```

The app will be available at `http://localhost:8080`.

## Project Structure

```
├── apps/client-app/
│   ├── src/
│   │   ├── data/
│   │   │   ├── models/         # TypeScript interfaces
│   │   │   ├── repositories/   # Data fetching/loading logic
│   │   │   └── transforms/     # Data formatting and computation logic
│   │   ├── data-files/         # JSON data files (source of truth)
│   │   ├── hooks/              # Business logic hooks (useCase, useCases)
│   │   ├── pages/
│   │   │   ├── caseList/       # List view with Case Cards
│   │   │   └── caseDetail/     # Tabbed view with feature modules
│   │   │       ├── features/   # Feature-specific components (chat, graph, timeline)
│   │   │       ├── hooks/      # Page-specific hooks
│   │   │       └── tabs/       # Tab layout components
│   │   ├── components/
│   │   │   └── shared/         # Reusable UI and Layout components
│   │   └── utils/              # Generic formatting helpers
│   └── ...
├── data/                       # Original source data (mirrored in apps/)
├── Dockerfile                  # Multi-stage production build
├── docker-compose.yml          # Container orchestration
└── nginx.conf                  # Nginx config for SPA routing
```

## API Keys / Environment Variables

None required. The chatbot uses a rule-based engine that operates entirely on the local JSON data. No external API calls are made.

## Assumptions & Trade-offs

1.  **Rule-based vs. LLM Chatbot**:
    - **Decision**: Implemented a rule-based `chatEngine.ts` instead of integrating an LLM (like OpenAI).
    - **Trade-off**: While less "intelligent" in handling natural language nuances, it is deterministic, extremely fast, and requires zero configuration (no API keys/costs). The architecture uses a clean `askQuestion(query, ctx)` interface, making it trivial to swap for a RAG (Retrieval-Augmented Generation) system later.
2.  **Data Persistence & State**:
    - **Decision**: Data is loaded from static JSON files via `repositories`.
    - **Trade-off**: This avoids the complexity of a backend/database for this exercise but means changes are not persisted. I chose this to focus on the **frontend domain modeling** and **UI/UX** aspects requested in the brief.
3.  **Visualization Tools**:
    - **Decision**: Used `@xyflow/react` (React Flow) for the task graph and `recharts` for financials.
    - **Trade-off**: These libraries add to the bundle size, but they provide a far superior user experience for complex data (interactive nodes, responsive charts) compared to custom-built SVG solutions within a limited timeframe.
4.  **Component Scoping**:
    - **Decision**: Features like the `Chatbot` and `TaskDependencyGraph` are colocated within the `CaseDetail` page folder.
    - **Trade-off**: This prioritizes "Screaming Architecture" where the folder structure reflects the product features. It makes the code easier to navigate for a specific page but would require moving to `src/components/shared` if these features were needed across different parts of the app.
5.  **Build-time Data Mirroring**:
    - **Decision**: Data files are duplicated into `src/data-files/`.
    - **Trade-off**: Vite (and the build system) requires assets to be within the `src` or `public` directory to be bundled effectively. Mirroring the data ensures the app works "out of the box" while keeping the original `data/` folder intact as requested.

## Ideas for More Time

1. **LLM-powered chatbot**: Replace the rule-based engine with OpenAI/Claude API calls for more natural conversation
2. **Real-time updates**: WebSocket integration for live case updates
3. **Push notifications**: Email/SMS alerts for milestones and status changes
4. **Document viewer**: In-app document preview for contracts, search results, etc.
5. **Multi-language support**: i18n for non-English speakers
6. **Accessibility**: WCAG 2.1 AA compliance
7. **Mobile app**: React Native version for iOS/Android
8. **Analytics dashboard**: Track case duration, cost trends, and performance metrics
