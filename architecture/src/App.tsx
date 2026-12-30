import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Network,
  Presentation,
} from 'lucide-react';
import {
  ENGINEERING_DECISIONS,
  PRESENTATION_SLIDES,
  RAG_STAGES,
  SECTIONS,
} from './data';
import { SystemDiagram } from './components/SystemDiagram';
import { LivePlayground, PerfMetric } from './components/LivePlayground';
import { TestingDashboard } from './components/TestingDashboard';

interface ArchMeta {
  environment: string;
  storageMode: string;
  geminiConfigured: boolean;
  config: Record<string, string | number>;
  knowledgeBase: {
    totalDocuments: number;
    totalChunks: number;
    embeddedChunks: number;
    embeddingModel: string;
    embeddingDimensions: number;
    categories: Record<string, number>;
    updatedAt: string | null;
    sampleChunks: Array<{
      title: string;
      heading: string | null;
      content: string;
      sourceUrl: string;
      embeddingPreview: number[] | null;
    }>;
  };
  dependencies: {
    backend: Record<string, string>;
    widget: Record<string, string>;
  };
}

export const App: React.FC = () => {
  const [sectionIdx, setSectionIdx] = useState(0);
  const [presentationMode, setPresentationMode] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [meta, setMeta] = useState<ArchMeta | null>(null);
  const [ragStage, setRagStage] = useState(0);
  const [showChunkExample, setShowChunkExample] = useState(false);
  const [perf, setPerf] = useState<PerfMetric[]>([]);

  useEffect(() => {
    fetch('/api/architecture/meta')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setMeta(d))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight') {
        if (presentationMode) setSlideIdx((i) => Math.min(PRESENTATION_SLIDES.length - 1, i + 1));
        else setSectionIdx((i) => Math.min(SECTIONS.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        if (presentationMode) setSlideIdx((i) => Math.max(0, i - 1));
        else setSectionIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [presentationMode]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const activeSection = presentationMode
    ? PRESENTATION_SLIDES[slideIdx].sectionId
    : SECTIONS[sectionIdx].id;

  const progressPct = presentationMode
    ? ((slideIdx + 1) / PRESENTATION_SLIDES.length) * 100
    : ((sectionIdx + 1) / SECTIONS.length) * 100;

  const avgTotal = perf.filter((p) => p.ok).length
    ? Math.round(perf.filter((p) => p.ok).reduce((a, b) => a + b.totalMs, 0) / perf.filter((p) => p.ok).length)
    : null;
  const totalTok = perf.reduce((a, b) => a + b.inTok + b.outTok, 0);

  const renderSection = (id: string) => {
    switch (id) {
      case 'overview':
        return (
          <>
            <div className="arch-eyebrow">01 • Project Overview</div>
            <h1 className="arch-h1">Heizen AI — Intelligent Business Assistant</h1>
            <p className="arch-lead">
              An independent, developer-grade AI assistant integrated into the locally cloned Heizen website
              using a Shadow-DOM React widget, NestJS REST &amp; SSE API, custom Hybrid RAG pipeline (RRF + MMR),
              deterministic Supply Chain Diagnostic &amp; ROI engine, and consent-gated demo lead capture.
            </p>
            <div className="arch-grid cols-3" style={{ marginBottom: 18 }}>
              <div className="arch-card"><h3>Business Problem</h3><p>Enterprise procurement teams face fragmented ERPs, spreadsheets, and slow manual PO/invoice workflows.</p></div>
              <div className="arch-card"><h3>Proposed Solution</h3><p>Answer questions strictly from verified website pages and quantify automation potential before a consultation.</p></div>
              <div className="arch-card"><h3>Core Value</h3><p>Grounded citations, zero fabricated pricing, reproducible ROI math, and structured lead handoff.</p></div>
            </div>
            <div className="arch-card">
              <h3>Implemented Customer Journey</h3>
              <div className="arch-flow">
                {['Website Visitor', 'AI Conversation', 'Understand Requirements', 'Recommend Solutions', 'Generate Summary / ROI', 'Explicit Consent', 'Save Demo Lead'].map((step, i) => (
                  <React.Fragment key={step}>
                    <span className="arch-flow-step active">{step}</span>
                    {i < 6 && <span className="arch-flow-arrow">→</span>}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </>
        );

      case 'architecture':
        return (
          <>
            <div className="arch-eyebrow">02 • System Architecture</div>
            <h1 className="arch-h1">Interactive 5-Layer Architecture</h1>
            <p className="arch-lead">Click <strong>Simulate Request</strong> to animate a real chat request lifecycle, or click any node to inspect its actual file path, function, and code snippet.</p>
            <SystemDiagram />
          </>
        );

      case 'stack':
        return (
          <>
            <div className="arch-eyebrow">03 • Technology Stack</div>
            <h1 className="arch-h1">Actual Installed Stack &amp; Trade-Offs</h1>
            <p className="arch-lead">Read dynamically from <code>backend/package.json</code> and <code>widget/package.json</code> via <code>/api/architecture/meta</code>.</p>
            <div className="arch-grid cols-2" style={{ marginBottom: 16 }}>
              <div className="arch-card">
                <h3>Backend Dependencies</h3>
                <pre className="arch-code">{meta ? JSON.stringify(meta.dependencies.backend, null, 2) : 'Loading…'}</pre>
              </div>
              <div className="arch-card">
                <h3>Widget Dependencies</h3>
                <pre className="arch-code">{meta ? JSON.stringify(meta.dependencies.widget, null, 2) : 'Loading…'}</pre>
              </div>
            </div>
            <div className="arch-table-wrap">
              <table className="arch-table">
                <thead><tr><th>Comparison</th><th>Chosen</th><th>Trade-Off Summary</th></tr></thead>
                <tbody>
                  <tr><td>NestJS vs Express</td><td><strong>NestJS 11</strong></td><td>Structured DI modules &amp; clean separation over minimal Express routing.</td></tr>
                  <tr><td>pgvector vs Dedicated Vector DB</td><td><strong>pgvector (with local JSON adapter)</strong></td><td>Single ACID database for documents, chunks, vectors &amp; leads; zero extra infra for demo scale.</td></tr>
                  <tr><td>Custom RAG vs LangChain</td><td><strong>Custom TypeScript RAG</strong></td><td>Full control over RRF (k=60), MMR (0.72), thresholds, and real inspector metrics.</td></tr>
                  <tr><td>SSE vs WebSockets</td><td><strong>SSE over fetch ReadableStream</strong></td><td>Simpler one-way token streaming over standard HTTP with zero socket lifecycle overhead.</td></tr>
                  <tr><td>RAG vs Fine-Tuning</td><td><strong>RAG</strong></td><td>Live website grounding, inline citations, and instant updates without retraining.</td></tr>
                </tbody>
              </table>
            </div>
          </>
        );

      case 'ingestion':
        return (
          <>
            <div className="arch-eyebrow">04 • Knowledge Ingestion</div>
            <h1 className="arch-h1">Cheerio Parsing &amp; Semantic Chunking</h1>
            <div className="arch-flow">
              {['Website HTML Files', 'Cheerio Parsing', 'Boilerplate Cleaning', 'SHA-256 Dedup', 'Chunking (400t / 80t)', 'Gemini Embeddings (768d)', 'Store Adapter'].map((s, i) => (
                <React.Fragment key={s}>
                  <span className="arch-flow-step active">{s}</span>
                  {i < 6 && <span className="arch-flow-arrow">→</span>}
                </React.Fragment>
              ))}
            </div>
            <div className="arch-grid cols-4" style={{ marginBottom: 14 }}>
              <div className="arch-card"><div className="arch-stat-label">Documents</div><div className="arch-stat-val">{meta?.knowledgeBase.totalDocuments ?? '—'}</div></div>
              <div className="arch-card"><div className="arch-stat-label">Chunks</div><div className="arch-stat-val">{meta?.knowledgeBase.totalChunks ?? '—'}</div></div>
              <div className="arch-card"><div className="arch-stat-label">Embedded (768d)</div><div className="arch-stat-val">{meta?.knowledgeBase.embeddedChunks ?? '—'}</div></div>
              <div className="arch-card"><div className="arch-stat-label">Chunk / Overlap</div><div className="arch-stat-val">400 / 80</div></div>
            </div>
            <button className="arch-btn primary" onClick={() => setShowChunkExample((v) => !v)}>
              {showChunkExample ? 'Hide Example' : 'View Example (Real Homepage Chunks)'}
            </button>
            {showChunkExample && meta?.knowledgeBase.sampleChunks.length ? (
              <div className="arch-grid cols-2" style={{ marginTop: 12 }}>
                {meta.knowledgeBase.sampleChunks.map((c, idx) => (
                  <div key={idx} className="arch-card">
                    <h3>Chunk {idx + 1}: {c.heading || c.title}</h3>
                    <p style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.5 }}>{c.content}</p>
                    {c.embeddingPreview && (
                      <pre className="arch-code">Embedding sample (first 8 of 768 dims): [{c.embeddingPreview.join(', ')}, …]</pre>
                    )}
                  </div>
                ))}
              </div>
            ) : null}
          </>
        );

      case 'rag':
        return (
          <>
            <div className="arch-eyebrow">05 • RAG Pipeline</div>
            <h1 className="arch-h1">Hybrid Retrieval, RRF &amp; MMR Algorithm</h1>
            <p className="arch-lead">Example query (simulated walkthrough): <em>&quot;How can Heizen automate invoice reconciliation?&quot;</em> — click any stage below to inspect it.</p>
            <div className="arch-diagram-box" style={{ marginBottom: 14 }}>
              <svg viewBox="0 0 860 190" width="100%" style={{ minWidth: 680, display: 'block' }}>
                <defs>
                  <marker id="rag-arr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                    <path d="M0,0 L7,3.5 L0,7 Z" fill="#2dd4bf" />
                  </marker>
                </defs>
                {/* Dual parallel retrieval branches */}
                <line x1="125" y1="95" x2="180" y2="50" stroke="#38bdf8" strokeWidth="1.8" className="arch-edge-animated" markerEnd="url(#rag-arr)" />
                <line x1="125" y1="95" x2="180" y2="140" stroke="#34d399" strokeWidth="1.8" className="arch-edge-animated" markerEnd="url(#rag-arr)" />
                <line x1="330" y1="50" x2="390" y2="95" stroke="#38bdf8" strokeWidth="1.8" className="arch-edge-animated" markerEnd="url(#rag-arr)" />
                <line x1="330" y1="140" x2="390" y2="95" stroke="#34d399" strokeWidth="1.8" className="arch-edge-animated" markerEnd="url(#rag-arr)" />
                <line x1="530" y1="95" x2="575" y2="95" stroke="#2dd4bf" strokeWidth="1.8" className="arch-edge-animated" markerEnd="url(#rag-arr)" />
                <line x1="705" y1="95" x2="745" y2="95" stroke="#2dd4bf" strokeWidth="1.8" className="arch-edge-animated" markerEnd="url(#rag-arr)" />
                {/* Nodes */}
                <rect x="12" y="68" width="113" height="54" rx="9" fill="#0f2030" stroke="#2dd4bf" strokeWidth="1.6" />
                <text x="68" y="92" textAnchor="middle" fill="#e6f0f6" fontSize="11.5" fontWeight="700">Query Rewrite</text>
                <text x="68" y="109" textAnchor="middle" fill="#8ea9ba" fontSize="9.5" fontFamily="monospace">Standalone Q</text>

                <rect x="180" y="23" width="150" height="54" rx="9" fill="#0f2030" stroke="#38bdf8" strokeWidth="1.6" />
                <text x="255" y="47" textAnchor="middle" fill="#e0f2fe" fontSize="11.5" fontWeight="700">Vector Search</text>
                <text x="255" y="64" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontFamily="monospace">Cosine • Top 10 (768d)</text>

                <rect x="180" y="113" width="150" height="54" rx="9" fill="#0f2030" stroke="#34d399" strokeWidth="1.6" />
                <text x="255" y="137" textAnchor="middle" fill="#d1fae5" fontSize="11.5" fontWeight="700">Keyword Search</text>
                <text x="255" y="154" textAnchor="middle" fill="#6ee7b7" fontSize="9.5" fontFamily="monospace">FTS / TF • Top 10</text>

                <rect x="390" y="68" width="140" height="54" rx="9" fill="#123244" stroke="#2dd4bf" strokeWidth="1.8" />
                <text x="460" y="92" textAnchor="middle" fill="#ccfbf1" fontSize="11.5" fontWeight="700">RRF Fusion</text>
                <text x="460" y="109" textAnchor="middle" fill="#5eead4" fontSize="9.5" fontFamily="monospace">k=60 + CS Boost</text>

                <rect x="575" y="68" width="130" height="54" rx="9" fill="#123244" stroke="#fbbf24" strokeWidth="1.6" />
                <text x="640" y="92" textAnchor="middle" fill="#fef3c7" fontSize="11.5" fontWeight="700">MMR Diversity</text>
                <text x="640" y="109" textAnchor="middle" fill="#fcd34d" fontSize="9.5" fontFamily="monospace">λ=0.72 → Top 5</text>

                <rect x="745" y="68" width="102" height="54" rx="9" fill="#0f2030" stroke="#818cf8" strokeWidth="1.6" />
                <text x="796" y="92" textAnchor="middle" fill="#e0e7ff" fontSize="11.5" fontWeight="700">Gemini SSE</text>
                <text x="796" y="109" textAnchor="middle" fill="#a5b4fc" fontSize="9.5" fontFamily="monospace">temp=0.1</text>
              </svg>
            </div>
            <div className="arch-flow">
              {RAG_STAGES.map((st, idx) => (
                <React.Fragment key={st.id}>
                  <button className={`arch-flow-step ${ragStage === idx ? 'active' : ''}`} onClick={() => setRagStage(idx)}>
                    {st.id}. {st.title}
                  </button>
                  {idx < RAG_STAGES.length - 1 && <span className="arch-flow-arrow">→</span>}
                </React.Fragment>
              ))}
            </div>
            <div className="arch-grid cols-2">
              <div className="arch-card">
                <h3>Stage {RAG_STAGES[ragStage].id}: {RAG_STAGES[ragStage].title}</h3>
                <p style={{ marginBottom: 8 }}><strong>What happens:</strong> {RAG_STAGES[ragStage].what}</p>
                <p style={{ marginBottom: 8 }}><strong>Why:</strong> {RAG_STAGES[ragStage].why}</p>
                <p style={{ fontFamily: 'var(--mono)', fontSize: 11.5, color: '#38bdf8' }}>{RAG_STAGES[ragStage].file}</p>
                <pre className="arch-code">{RAG_STAGES[ragStage].example}</pre>
              </div>
              <div className="arch-card">
                <h3>Core Scoring Formulas</h3>
                <pre className="arch-code">{`Cosine Similarity:\n  sim(A, B) = (A · B) / (||A|| * ||B||)\n\nReciprocal Rank Fusion (k = 60):\n  RRF(d) = Σ  1 / (60 + rank_i(d))\n\nMaximal Marginal Relevance (λ = 0.72):\n  MMR(d) = 0.72 * rel(d) - 0.28 * max_s∈S sim(d, s)`}</pre>
              </div>
            </div>
          </>
        );

      case 'config':
        return (
          <>
            <div className="arch-eyebrow">06 • AI Configuration</div>
            <h1 className="arch-h1">Live Runtime Configuration (Allowlisted)</h1>
            <p className="arch-lead">Read directly from <code>GET /api/architecture/meta</code>. No API keys or secrets are ever returned.</p>
            <div className="arch-table-wrap">
              <table className="arch-table">
                <thead><tr><th>Parameter</th><th>Current Value</th></tr></thead>
                <tbody>
                  {meta ? Object.entries(meta.config).map(([k, v]) => (
                    <tr key={k}>
                      <td style={{ fontFamily: 'var(--mono)', color: '#38bdf8' }}>{k}</td>
                      <td style={{ fontFamily: 'var(--mono)' }}>{String(v)}</td>
                    </tr>
                  )) : <tr><td colSpan={2}>Loading live config…</td></tr>}
                </tbody>
              </table>
            </div>
          </>
        );

      case 'memory':
        return (
          <>
            <div className="arch-eyebrow">07 • Conversation Memory</div>
            <h1 className="arch-h1">Bounded History + Structured State Merge</h1>
            <p className="arch-lead">Combines the last <strong>6 messages</strong> with a 14-field <code>ConversationState</code> merged non-destructively in <code>ChatService.mergeConversationState()</code>.</p>
            <div className="arch-grid cols-3">
              <div className="arch-card"><h3>Message 1 (Synthetic)</h3><p>&quot;I have five warehouses in Ahmedabad.&quot;</p><pre className="arch-code">{`{ warehouseCount: 5,\n  location: "Ahmedabad" }`}</pre></div>
              <div className="arch-card"><h3>Message 2 (Synthetic)</h3><p>&quot;We process 5,000 purchase orders monthly.&quot;</p><pre className="arch-code">{`{ warehouseCount: 5,\n  location: "Ahmedabad",\n  monthlyPurchaseOrders: 5000 }`}</pre></div>
              <div className="arch-card"><h3>Message 3 (Synthetic)</h3><p>&quot;My budget is ₹25 lakh.&quot;</p><pre className="arch-code">{`{ warehouseCount: 5,\n  location: "Ahmedabad",\n  monthlyPurchaseOrders: 5000,\n  budget: "₹25 lakh" }`}</pre></div>
            </div>
          </>
        );

      case 'tools':
        return (
          <>
            <div className="arch-eyebrow">08 • AI Agent and Tools</div>
            <h1 className="arch-h1">Deterministic Actions vs LLM Prose</h1>
            <div className="arch-flow">
              {['User Request', 'Intent Detection', 'Extract Requirements', 'Validate Inputs', 'Explicit Consent', 'Backend Operation', 'DB Confirmation', 'HZ-DEMO-* Ref'].map((s, i) => (
                <React.Fragment key={s}>
                  <span className="arch-flow-step active">{s}</span>
                  {i < 7 && <span className="arch-flow-arrow">→</span>}
                </React.Fragment>
              ))}
            </div>
            <div className="arch-grid cols-2">
              <div className="arch-card"><h3>Diagnostic &amp; ROI Calculator</h3><p>Pure TypeScript math via <code>POST /api/diagnostic/calculate</code>. Zero LLM arithmetic.</p></div>
              <div className="arch-card"><h3>Consent-Gated Demo Leads</h3><p><code>LeadsService.createDemoLead()</code> checks <code>consent === true</code>, deduplicates normalized email/company + requirement, and returns SHA-1 <code>HZ-DEMO-*</code> ID.</p></div>
            </div>
          </>
        );

      case 'database':
        return (
          <>
            <div className="arch-eyebrow">09 • Database Architecture</div>
            <h1 className="arch-h1">PostgreSQL + pgvector Schema</h1>
            <p className="arch-lead">Defined in <code>supabase/migrations/001_init_pgvector.sql</code>. Active mode right now: <span className="arch-badge info">{meta?.storageMode || 'local-json'}</span></p>
            <div className="arch-grid cols-3">
              <div className="arch-card">
                <h3>documents</h3>
                <pre className="arch-code">{`PK id UUID\n   title TEXT\nUQ source_url TEXT\n   content_hash TEXT\n   created_at TIMESTAMPTZ`}</pre>
              </div>
              <div className="arch-card">
                <h3>document_chunks</h3>
                <pre className="arch-code">{`PK id UUID\nFK document_id -> documents.id\n   heading TEXT\n   content TEXT\n   embedding VECTOR(768) [HNSW]\n   search_vector TSVECTOR [GIN]\n   metadata JSONB`}</pre>
              </div>
              <div className="arch-card">
                <h3>leads</h3>
                <pre className="arch-code">{`PK id UUID\n   company_name / customer_name\n   email / industry\n   requirement / current_system\n   lead_score INT (0-100)\n   status TEXT\n   is_demo BOOLEAN DEFAULT TRUE`}</pre>
              </div>
            </div>
          </>
        );

      case 'api':
        return (
          <>
            <div className="arch-eyebrow">10 • API Architecture</div>
            <h1 className="arch-h1">Implemented REST &amp; SSE Endpoints</h1>
            <div className="arch-table-wrap">
              <table className="arch-table">
                <thead><tr><th>Method</th><th>Endpoint</th><th>Purpose</th><th>Access</th></tr></thead>
                <tbody>
                  <tr><td><span className="arch-badge ok">GET</span></td><td><code>/api/health</code></td><td>Status, model config, KB counts</td><td>Public local</td></tr>
                  <tr><td><span className="arch-badge info">POST</span></td><td><code>/api/chat</code></td><td>Non-streaming RAG + telemetry JSON</td><td>Rate limited</td></tr>
                  <tr><td><span className="arch-badge info">POST</span></td><td><code>/api/chat/stream</code></td><td>SSE streaming (`token`, `meta`, `done`)</td><td>Rate limited</td></tr>
                  <tr><td><span className="arch-badge info">POST</span></td><td><code>/api/diagnostic/calculate</code></td><td>Deterministic ROI math</td><td>Public local</td></tr>
                  <tr><td><span className="arch-badge info">POST</span></td><td><code>/api/leads</code></td><td>Save consent-gated demo lead</td><td>Consent required</td></tr>
                  <tr><td><span className="arch-badge warn">GET</span></td><td><code>/api/admin/leads</code></td><td>List demo leads &amp; summary</td><td>Localhost + dev only</td></tr>
                  <tr><td><span className="arch-badge warn">GET</span></td><td><code>/api/architecture/meta</code></td><td>Safe allowlisted metadata</td><td>Localhost + dev only</td></tr>
                </tbody>
              </table>
            </div>
          </>
        );

      case 'security':
        return (
          <>
            <div className="arch-eyebrow">11 • Security</div>
            <h1 className="arch-h1">Security Controls Audit</h1>
            <div className="arch-table-wrap">
              <table className="arch-table">
                <thead><tr><th>Control</th><th>Implementation</th><th>Status</th><th>Remaining Risk</th></tr></thead>
                <tbody>
                  <tr><td>API Key Protection</td><td>Server-side <code>backend/.env</code> only</td><td><span className="arch-badge ok">Implemented</span></td><td>Rotate if ever leaked</td></tr>
                  <tr><td>Input Validation</td><td>Sanitize + 2,000 char cap</td><td><span className="arch-badge ok">Implemented</span></td><td>No schema library (Zod) yet</td></tr>
                  <tr><td>Rate Limiting</td><td>In-memory 30 req/min/IP</td><td><span className="arch-badge ok">Implemented</span></td><td>Resets on restart; use Redis in prod</td></tr>
                  <tr><td>Prompt Injection</td><td>Regex guard + untrusted-data framing</td><td><span className="arch-badge ok">Implemented</span></td><td>Novel phrasing may still test boundaries</td></tr>
                  <tr><td>XSS Protection</td><td>Custom React Markdown (no dangerouslySetInnerHTML)</td><td><span className="arch-badge ok">Implemented</span></td><td>Admin uses HTML escaping helper</td></tr>
                  <tr><td>Admin Auth</td><td>Localhost + <code>NODE_ENV!==production</code></td><td><span className="arch-badge warn">Partially Implemented</span></td><td>Needs SSO/RBAC for public deploy</td></tr>
                </tbody>
              </table>
            </div>
          </>
        );

      case 'playground':
        return (
          <>
            <div className="arch-eyebrow">12 • Live Execution Playground</div>
            <h1 className="arch-h1">Execute the Real RAG Pipeline</h1>
            <p className="arch-lead">Runs a live request against <code>POST /api/chat</code> and displays actual runtime telemetry — never simulated.</p>
            <LivePlayground onMetric={(m) => setPerf((prev) => [...prev, m])} />
          </>
        );

      case 'testing':
        return (
          <>
            <div className="arch-eyebrow">13 • Testing &amp; Evaluation</div>
            <h1 className="arch-h1">Live Regression Test Runner</h1>
            <p className="arch-lead">Execute individual checks against the running backend. Factual answers are marked <strong>Needs Review</strong> for human verification.</p>
            <TestingDashboard />
          </>
        );

      case 'performance':
        return (
          <>
            <div className="arch-eyebrow">14 • Performance Dashboard</div>
            <h1 className="arch-h1">Measured Session Telemetry</h1>
            {perf.length === 0 ? (
              <div className="arch-card"><p>No measurements available yet. Run a query in <strong>12. Live Execution</strong> to record real latencies and token counts.</p></div>
            ) : (
              <div className="arch-grid cols-4">
                <div className="arch-card"><div className="arch-stat-label">Total Requests</div><div className="arch-stat-val">{perf.length}</div></div>
                <div className="arch-card"><div className="arch-stat-label">Avg Latency</div><div className="arch-stat-val">{avgTotal ?? '—'} ms</div></div>
                <div className="arch-card"><div className="arch-stat-label">Total Tokens</div><div className="arch-stat-val">{totalTok}</div></div>
                <div className="arch-card"><div className="arch-stat-label">Failed</div><div className="arch-stat-val">{perf.filter((p) => !p.ok).length}</div></div>
              </div>
            )}
          </>
        );

      case 'decisions':
        return (
          <>
            <div className="arch-eyebrow">15 • Engineering Decisions</div>
            <h1 className="arch-h1">Key Design Trade-Offs</h1>
            <div className="arch-grid cols-2">
              {ENGINEERING_DECISIONS.map((d) => (
                <div key={d.q} className="arch-card">
                  <h3>{d.q}</h3>
                  <p style={{ marginBottom: 4 }}><strong>Chosen:</strong> {d.approach}</p>
                  <p style={{ marginBottom: 4 }}><strong>Why:</strong> {d.reason}</p>
                  <p style={{ marginBottom: 4 }}><strong>Pros:</strong> {d.pros}</p>
                  <p><strong>When to reconsider:</strong> {d.when}</p>
                </div>
              ))}
            </div>
          </>
        );

      case 'future':
        return (
          <>
            <div className="arch-eyebrow">16 • Future Improvements</div>
            <h1 className="arch-h1">Production Roadmap</h1>
            <div className="arch-grid cols-3">
              {[
                ['Full Vector Ingestion Queue', 'Rate-limited worker to embed all 1,676 chunks (beyond current 207 free-tier subset).'],
                ['Live Supabase pgvector', 'Deploy migration SQL with HNSW index and switch via env vars.'],
                ['Redis Caching & Rate Limit', 'Distributed rate limiting and semantic caching across replicas.'],
                ['Cross-Encoder Reranking', 'Optional precision reranker after RRF/MMR fusion.'],
                ['SSO / RBAC Admin Auth', 'Replace localhost check with authenticated roles before public deploy.'],
                ['Automated RAG Evaluation', 'CI harness measuring recall@5, faithfulness, and citation accuracy.'],
              ].map(([title, desc]) => (
                <div key={title} className="arch-card"><h3>{title}</h3><p>{desc}</p></div>
              ))}
            </div>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="arch-shell">
      <div className="arch-topbar">
        <div className="arch-brand">
          <Network size={18} color="#38bdf8" />
          <span>Heizen AI — Explore Architecture</span>
          <span className="arch-pill">Dev / Interview Demo</span>
        </div>

        <div className="arch-actions">
          <button
            className={`arch-btn ${presentationMode ? 'active' : ''}`}
            onClick={() => setPresentationMode((v) => !v)}
          >
            <Presentation size={13} />
            {presentationMode ? 'Exit Interview Mode' : 'Interview Mode'}
          </button>
          <button className="arch-btn" onClick={toggleFullscreen} title="Toggle Fullscreen">
            {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
          <a href="/" className="arch-btn">
            <ArrowLeft size={13} /> Back to Website
          </a>
        </div>
      </div>

      <div className="arch-progress">
        <div className="arch-progress-bar" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="arch-main">
        {!presentationMode && (
          <nav className="arch-sidebar">
            {SECTIONS.map((s, idx) => (
              <button
                key={s.id}
                className={`arch-nav-item ${sectionIdx === idx ? 'active' : ''}`}
                onClick={() => setSectionIdx(idx)}
              >
                <span className="arch-nav-num">{s.num}</span>
                <span>{s.title}</span>
              </button>
            ))}
          </nav>
        )}

        <main className={`arch-content ${presentationMode ? 'presentation' : ''}`}>
          {presentationMode && (
            <div style={{ marginBottom: 18, padding: '12px 16px', borderRadius: 10, background: 'rgba(45,212,191,0.1)', border: '1px solid rgba(45,212,191,0.3)' }}>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: '#2dd4bf', fontWeight: 700 }}>
                SLIDE {PRESENTATION_SLIDES[slideIdx].num} OF {PRESENTATION_SLIDES.length} — {PRESENTATION_SLIDES[slideIdx].title.toUpperCase()}
              </div>
              <div style={{ fontSize: 15, marginTop: 4, color: '#e6f0f6' }}>
                {PRESENTATION_SLIDES[slideIdx].summary}
              </div>
            </div>
          )}
          {renderSection(activeSection)}
        </main>
      </div>

      <footer className="arch-footer">
        <button
          className="arch-btn"
          disabled={presentationMode ? slideIdx === 0 : sectionIdx === 0}
          onClick={() =>
            presentationMode
              ? setSlideIdx((i) => Math.max(0, i - 1))
              : setSectionIdx((i) => Math.max(0, i - 1))
          }
        >
          <ChevronLeft size={14} /> Previous
        </button>

        <span style={{ fontSize: 12, color: '#8ea9ba', fontFamily: 'var(--mono)' }}>
          {presentationMode
            ? `Slide ${slideIdx + 1} / ${PRESENTATION_SLIDES.length} • Use ← / → arrows`
            : `${SECTIONS[sectionIdx].num} / 16 — ${SECTIONS[sectionIdx].title} • Use ← / → arrows`}
        </span>

        <button
          className="arch-btn primary"
          disabled={
            presentationMode
              ? slideIdx === PRESENTATION_SLIDES.length - 1
              : sectionIdx === SECTIONS.length - 1
          }
          onClick={() =>
            presentationMode
              ? setSlideIdx((i) => Math.min(PRESENTATION_SLIDES.length - 1, i + 1))
              : setSectionIdx((i) => Math.min(SECTIONS.length - 1, i + 1))
          }
        >
          Next <ChevronRight size={14} />
        </button>
      </footer>
    </div>
  );
};

