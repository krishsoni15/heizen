# Heizen AI — Intelligent Business Assistant (Independent Demo)

An AI-powered business assistant integrated into the locally cloned Heizen website (`heizen.work`) using a **NestJS + TypeScript** backend, **custom RAG pipeline** (hybrid vector + keyword search with Reciprocal Rank Fusion `k=60`), **Google Gemini** (`@google/genai`), **Supabase pgvector** (with a replaceable local JSON fallback store), a **Shadow-DOM React chat widget**, a **dev-only AI Inspector**, and a **local-only Leads Dashboard**.

> **Important:** This is an **independent demonstration**. Original third-party tracking pixels and external form submissions are disabled, and demo leads are never sent to Heizen.

---

## Project Structure

```text
heizen.work/
├── backend/                     # NestJS + TypeScript REST & SSE backend (port 3001)
│   ├── src/
│   │   ├── ai/                  # Gemini SDK wrapper + strict prompts
│   │   ├── chat/                # Streaming chat controller, memory, intent detection
│   │   ├── common/              # Centralized config, validation, rate limit, redaction
│   │   ├── database/            # Replaceable adapter (Supabase pgvector | local JSON)
│   │   ├── leads/               # Consent-gated lead creation + deterministic scoring
│   │   ├── rag/                 # Cheerio ingestion, embeddings, hybrid RRF retrieval
│   │   ├── app.module.ts
│   │   └── main.ts
│   └── data/                    # Local fallback stores (knowledge_store.json, leads_store.json)
├── widget/                      # Embeddable React + TypeScript widget (Shadow DOM)
│   ├── src/
│   │   ├── components/          # ChatWidget, InspectorPanel, RequirementCard, MarkdownText
│   │   ├── styles.css           # Scoped CSS (zero leakage into host website)
│   │   └── main.tsx
│   └── dist/heizen-ai-widget.js # Built IIFE bundle
├── admin/
│   └── index.html               # Local dev-only Leads Dashboard (/admin)
├── supabase/migrations/
│   └── 001_init_pgvector.sql    # documents, document_chunks, leads, cosine & FTS RPCs
├── server.js                    # Serves cloned site + /widget + /admin + /api proxy
├── .env.example
├── ARCHITECTURE.md
└── INTERVIEW.md
```

---

## Quick Start

### 1. Configure Environment Variables

```bash
cp .env.example backend/.env
```

Fill in:
- `GEMINI_API_KEY` — required for live Gemini LLM streaming, intent classification, requirement extraction, and 768-dim vector embeddings.
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` — optional. If omitted, the backend uses a local JSON embedding store (`backend/data/`) with real cosine similarity and keyword search.

### 2. Run Supabase Migration (Optional)

Execute [supabase/migrations/001_init_pgvector.sql](supabase/migrations/001_init_pgvector.sql) in your Supabase SQL Editor.

### 3. Ingest the Cloned Website

```bash
cd backend
npm install
npm run build
npm run ingest              # or: npm run ingest -- --force (re-index with embeddings)
```

### 4. Build the Embeddable Widget

```bash
cd ../widget
npm install
npm run build
```

### 5. Run Both Servers

Terminal 1 (NestJS Backend on `127.0.0.1:3001`):
```bash
cd backend && npm start
```

Terminal 2 (Cloned Website + Reverse Proxy on `localhost:8080`):
```bash
node server.js 8080
```

### Open Locally

- **Cloned Website + Floating AI Widget:** http://localhost:8080
- **Local Dev Leads Dashboard:** http://localhost:8080/admin
- **Health Endpoint:** http://localhost:8080/api/health

---

## API Endpoints

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Backend health, storage mode, KB counts, Gemini status |
| `POST` | `/api/chat` | Non-streaming RAG chat response + citations + telemetry |
| `POST` | `/api/chat/stream` | SSE streaming response (`token`, `meta`, `done`, `error`) |
| `POST` | `/api/leads` | Save consent-gated demonstration lead locally or in Supabase |
| `GET` | `/api/admin/leads` | List leads & summary stats (localhost + dev mode only) |
| `GET` | `/api/admin/leads/:id` | Single lead detail (localhost + dev mode only) |
