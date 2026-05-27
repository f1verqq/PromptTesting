# PromptLab

A full-stack application for testing, comparing, and evaluating AI prompts against the Claude API. Build a library of prompts, run them with real-time streaming, track results over time, and compare multiple prompts head-to-head.

---

## What it does

Writing good prompts is iterative work. PromptLab gives you a structured environment to do that iteration — save and organize your prompts, fire them against Claude with live token-by-token streaming, rate and annotate the outputs, and run side-by-side comparisons when you're trying to decide between two approaches.

**Core features:**

- **Prompt Library** — Create, edit, duplicate, and tag prompts. Each prompt has a system message and a user template with variable placeholders.
- **Test Runner** — Streams responses in real-time via Server-Sent Events. Displays latency, token counts, and estimated cost for every run.
- **Results History** — A searchable, sortable log of every test you've run. Rate outputs 1–5 stars and export the full dataset as JSON or CSV.
- **Compare Mode** — Run the same input against 2–4 prompts simultaneously and read the outputs in a side-by-side view.
- **Dashboard** — A stats overview with quick-access actions so you can get straight to work.

---

## Stack

| Layer     | Technology                                     |
|-----------|------------------------------------------------|
| Frontend  | React 18 · Vite · Tailwind CSS · React Router |
| Backend   | Node.js · Express                              |
| Database  | PostgreSQL                                     |
| AI        | Anthropic Claude API (`@anthropic-ai/sdk`)     |
| Streaming | Server-Sent Events (SSE)                       |

---

## Getting started

### Prerequisites

- Node.js 18 or later
- PostgreSQL running locally (or a hosted connection string)
- An [Anthropic API key](https://console.anthropic.com/)

### 1. Clone and set up the backend

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and fill in `DATABASE_URL` and `ANTHROPIC_API_KEY`, then start the server:

```bash
npm run dev
```

The backend runs on **http://localhost:3001**. On first start it will initialize the database schema automatically.

### 2. Set up the frontend

```bash
cd frontend
npm install
npm run dev
```

The app opens at **http://localhost:5173**. The Vite dev server proxies all `/api` requests to `localhost:3001`, so there are no CORS issues during development.

---

## Environment variables

All environment variables live in `backend/.env`. The frontend has none — the API key never leaves the server.

| Variable            | Required | Description                                          |
|---------------------|----------|------------------------------------------------------|
| `DATABASE_URL`      | Yes      | PostgreSQL connection string                         |
| `ANTHROPIC_API_KEY` | Yes      | Your Anthropic API key                               |
| `PORT`              | No       | Server port (default: `3001`)                        |
| `NODE_ENV`          | No       | `development` or `production` (default: `development`) |
| `FRONTEND_URL`      | No       | CORS allowed origin (default: `http://localhost:5173`) |

---

## API reference

### Prompts

```
POST   /api/prompts              Create a prompt
GET    /api/prompts              List all prompts
GET    /api/prompts/:id          Get a single prompt
PUT    /api/prompts/:id          Update a prompt
DELETE /api/prompts/:id          Delete a prompt
POST   /api/prompts/:id/duplicate  Duplicate a prompt
```

### Tests

```
POST   /api/tests/stream         Run a prompt (SSE streaming)
POST   /api/tests/compare        Run a multi-prompt comparison
GET    /api/tests                List all test results
GET    /api/tests/:id            Get a single result
DELETE /api/tests/:id            Delete a result
POST   /api/tests/:id/rate       Rate a result (1–5 stars)
GET    /api/tests/export/json    Export all results as JSON
GET    /api/tests/export/csv     Export all results as CSV
```

### Health

```
GET    /api/health
```

---

## Project structure

```
prompt-testing-framework/
├── backend/
│   ├── controllers/         promptController.js, testController.js
│   ├── db/                  connection.js, init.sql
│   ├── middleware/          errorHandler.js, validation.js
│   ├── routes/              prompts.js, tests.js, index.js
│   ├── utils/               anthropic.js
│   └── server.js
└── frontend/
    └── src/
        ├── components/      Navigation, PromptCard, PromptEditor,
        │                    OutputDisplay, MetricsCard, ResultsTable,
        │                    StarRating, LoadingSkeleton
        ├── context/         AppContext (global toast notifications)
        ├── hooks/           usePrompts, useTests, useApi
        ├── pages/           Dashboard, Library, TestRunner,
        │                    Results, Compare, CreatePrompt,
        │                    EditPrompt, PromptDetail
        └── utils/           api.js, constants.js
```

---

## Building for production

```bash
# Build the frontend
cd frontend && npm run build

# The backend serves the built files — set NODE_ENV=production in your .env
cd ../backend && NODE_ENV=production node server.js
```

Make sure `FRONTEND_URL` is set to your actual domain when deploying so the CORS policy is correct.
