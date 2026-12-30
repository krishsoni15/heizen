# Architecture — Heizen AI Business Assistant

## High-Level Flow

```mermaid
flowchart LR
    Site["Cloned Heizen Website (localhost:8080)"] --> Server["Node.js Server / Proxy (server.js)"]
    Widget["React Chat Widget (Shadow DOM)"] --> Server
    Inspector["AI Inspector Panel (Dev Only)"] --> Widget
    Admin["Leads Dashboard (/admin)"] --> Server
    Server -->|"/api/* proxy (SSE)"| Nest["NestJS REST API (127.0.0.1:3001)"]
    Nest --> Chat["ChatService (Memory + Guards + Intent)"]
    Chat --> Rag["RagService (Hybrid RRF k=60)"]
    Rag --> Emb["EmbeddingService (768-dim)"]
    Rag --> DB["DatabaseService Adapter"]
    DB -->|"Configured"| Supa["Supabase PostgreSQL + pgvector"]
    DB -->|"Fallback"| Local["Local JSON Store (Cosine + Keyword)"]
    Chat --> Gemini["GeminiService (@google/genai)"]
    Chat --> Leads["LeadsService (Deterministic Score)"]
    Leads --> DB
```

## Key Subsystems

1. **Host Preservation Layer (`server.js`)**
   - Serves the cloned Next.js static HTML, CSS, JS, fonts, images (with local `/_next/image?url=...` resolution), and Range-capable MP4/WebM videos.
   - Strips third-party tracking pixels (`facebook.com/tr`, `px.ads.linkedin.com`, GTM) at response time without mutating cloned files on disk.
   - Blocks external form submissions and injects `/widget/heizen-ai-widget.js`.
   - Proxies `/api/*` requests directly to NestJS (`127.0.0.1:3001`) including Server-Sent Events (SSE).

2. **Shadow-DOM Embeddable Widget (`widget/`)**
   - Built as a single self-contained IIFE bundle (`widget/dist/heizen-ai-widget.js`).
   - Mounted inside `#heizen-ai-root`'s Shadow DOM so Heizen's Tailwind v4 styles never conflict with the widget and vice versa.
   - Uses an XSS-safe custom Markdown renderer (never uses `dangerouslySetInnerHTML`).

3. **NestJS Backend (`backend/src/`)**
   - **DatabaseModule (Global):** Replaceable adapter supporting both Supabase `pgvector` RPC functions and a local JSON embedding store with exact cosine similarity math.
   - **AiModule (Global):** Official `@google/genai` SDK wrapper supporting streaming generation, 768-dim embeddings, and structured JSON output. Never fabricates answers when `GEMINI_API_KEY` is missing.
   - **RagModule:** Cheerio HTML parser, SHA-256 deduplication, semantic chunking (`400` target tokens / `80` token overlap), hybrid vector + keyword retrieval merged with Reciprocal Rank Fusion (`k=60`).
   - **ChatModule:** Input validation, prompt-injection guard, 6-message conversation memory, intent detection, strict grounding checks, real-time telemetry emission, and SSE streaming.
   - **LeadsModule:** Explicit consent enforcement, email validation, deterministic 0–100 lead scoring, and localhost/dev-only admin endpoints.

