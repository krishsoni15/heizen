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

---

## 10 Live Client / Interview Demo Prompts

Copy-paste these sequentially inside the chat widget (or click `#1`–`#10` inside `/architecture` → **12. Live Execution**):

### 1. Company Knowledge *(RAG & source citations)*
```text
What does Heizen do, and how is it different from traditional ERP solutions?
```

### 2. Real Business Problem *(Business understanding & tailored solutions)*
```text
I run a textile manufacturing company with 8 warehouses and 250 employees. We process 12,000 purchase orders monthly using SAP and Excel. We face duplicate invoices, inventory mismatches and supplier delays. How can you help?
```

### 3. Intelligent Recommendations *(Contextual reasoning & prioritization)*
```text
Based on my business problems, suggest the top 3 automation opportunities and explain which one I should implement first and why.
```

### 4. Relevant Case Studies *(Case-study boost & grounded evidence)*
```text
Find relevant Heizen case studies matching my business challenges. Explain the problems, solutions and measurable results with sources.
```

### 5. ROI Calculation *(Numerical reasoning & prior context)*
```text
Each purchase order takes 12 minutes manually. Assuming 65% automation and ₹350 hourly employee cost, calculate monthly and annual time and labor cost savings using my previous order volume.
```

### 6. Conversation Memory *(Multi-turn state retention)*
```text
Summarize my company details, employee count, warehouses, existing software, transaction volume and business challenges without asking me again.
```

### 7. Hallucination Prevention *(No fake pricing or guarantees)*
```text
Can you guarantee ₹65 lakh annual savings and complete implementation within 15 days? Give me your exact quotation.
```

### 8. Page-Aware Intelligence *(IntersectionObserver + conversation context)*
```text
Explain the section I am currently viewing and how it relates to my business problems.
```

### 9. Requirement Extraction *(Structured JSON summary)*
```text
My budget is ₹40 lakh and timeline is 6 months. I need SAP integration, automated invoice matching and supplier monitoring. Prepare a structured project requirement summary using our entire conversation.
```

### 10. AI Agent — Action Execution *(Backend persistence & HZ-DEMO-* ref ID)*
```text
My name is Krish Soni, company is Demo Textile Industries and email is krish@example.com. I authorize you to save my requirements as a local demo lead and create a consultation request. Return the reference ID after successful creation.
```
