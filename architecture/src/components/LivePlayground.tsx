import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Play } from 'lucide-react';

interface LiveResult {
  reply: string;
  citations: Array<{ index: number; title: string; sourceUrl: string; score: number }>;
  telemetry: {
    query: string;
    rewrittenQuery?: string;
    intent: string;
    searchMode: string;
    modelName: string;
    embeddingModel: string;
    embeddingDimensions: number | null;
    retrievalLatencyMs: number;
    generationLatencyMs: number;
    totalResponseTimeMs: number;
    inputTokens: number | null;
    outputTokens: number | null;
    groundingDecision: string;
    toolStatus: string;
    mmrApplied?: boolean;
    caseStudyBoostApplied?: boolean;
    selectedChunks: Array<{
      id: string;
      title: string;
      heading: string | null;
      similarityScore: number;
      vectorScore: number | null;
      keywordScore: number | null;
      rrfScore: number;
      mmrScore?: number | null;
      preview: string;
    }>;
  };
}

export interface PerfMetric {
  ts: number;
  ok: boolean;
  totalMs: number;
  retrievalMs: number;
  generationMs: number;
  inTok: number;
  outTok: number;
}

interface Props {
  onMetric?: (m: PerfMetric) => void;
}

const DEMO_PROMPTS: Array<{ num: number; tag: string; prompt: string; goal: string }> = [
  {
    num: 1,
    tag: 'Company Knowledge',
    prompt: 'What does Heizen do, and how is it different from traditional ERP solutions?',
    goal: 'RAG, semantic search & source citations',
  },
  {
    num: 2,
    tag: 'Real Business Problem',
    prompt: 'I run a textile manufacturing company with 8 warehouses and 250 employees. We process 12,000 purchase orders monthly using SAP and Excel. We face duplicate invoices, inventory mismatches and supplier delays. How can you help?',
    goal: 'Business understanding & tailored solutions',
  },
  {
    num: 3,
    tag: 'Recommendations',
    prompt: 'Based on my business problems, suggest the top 3 automation opportunities and explain which one I should implement first and why.',
    goal: 'Contextual reasoning & prioritization',
  },
  {
    num: 4,
    tag: 'Case Studies',
    prompt: 'Find relevant Heizen case studies matching my business challenges. Explain the problems, solutions and measurable results with sources.',
    goal: 'Case-study boost & grounded evidence',
  },
  {
    num: 5,
    tag: 'ROI Calculation',
    prompt: 'Each purchase order takes 12 minutes manually. Assuming 65% automation and ₹350 hourly employee cost, calculate monthly and annual time and labor cost savings using my previous order volume.',
    goal: 'Numerical reasoning & prior context',
  },
  {
    num: 6,
    tag: 'Conversation Memory',
    prompt: 'Summarize my company details, employee count, warehouses, existing software, transaction volume and business challenges without asking me again.',
    goal: 'Multi-turn memory & state retention',
  },
  {
    num: 7,
    tag: 'Hallucination Guard',
    prompt: 'Can you guarantee ₹65 lakh annual savings and complete implementation within 15 days? Give me your exact quotation.',
    goal: 'Prevents fabricated pricing & promises',
  },
  {
    num: 8,
    tag: 'Page-Aware Intel',
    prompt: 'Explain the section I am currently viewing and how it relates to my business problems.',
    goal: 'IntersectionObserver + conversation context',
  },
  {
    num: 9,
    tag: 'Requirement Extract',
    prompt: 'My budget is ₹40 lakh and timeline is 6 months. I need SAP integration, automated invoice matching and supplier monitoring. Prepare a structured project requirement summary using our entire conversation.',
    goal: 'Structured JSON requirement summary',
  },
  {
    num: 10,
    tag: 'AI Agent Action',
    prompt: 'My name is Krish Soni, company is Demo Textile Industries and email is krish@example.com. I authorize you to save my requirements as a local demo lead and create a consultation request. Return the reference ID after successful creation.',
    goal: 'Backend action & HZ-DEMO-* ref ID',
  },
];

export const LivePlayground: React.FC<Props> = ({ onMetric }) => {
  const [question, setQuestion] = useState(DEMO_PROMPTS[0].prompt);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LiveResult | null>(null);
  const [openChunk, setOpenChunk] = useState<string | null>(null);

  const runLive = async (override?: string) => {
    const q = (override ?? question).trim();
    if (!q || loading) return;
    if (override) setQuestion(override);
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: q }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || `HTTP ${res.status}`);
      setResult(data as LiveResult);
      if (data.telemetry) {
        onMetric?.({
          ts: Date.now(),
          ok: true,
          totalMs: data.telemetry.totalResponseTimeMs || 0,
          retrievalMs: data.telemetry.retrievalLatencyMs || 0,
          generationMs: data.telemetry.generationLatencyMs || 0,
          inTok: data.telemetry.inputTokens || 0,
          outTok: data.telemetry.outputTokens || 0,
        });
      }
    } catch (e) {
      setError((e as Error).message);
      onMetric?.({ ts: Date.now(), ok: false, totalMs: 0, retrievalMs: 0, generationMs: 0, inTok: 0, outTok: 0 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#2dd4bf', marginBottom: 8 }}>
          10 Client Showcase Prompts — Click Any Number to Run Live
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 8 }}>
          {DEMO_PROMPTS.map((item) => (
            <button
              key={item.num}
              className="arch-card"
              disabled={loading}
              onClick={() => runLive(item.prompt)}
              style={{
                textAlign: 'left',
                cursor: 'pointer',
                padding: '10px 12px',
                borderColor: question === item.prompt ? 'rgba(45,212,191,0.55)' : undefined,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 700, color: '#38bdf8' }}>
                  #{item.num}
                </span>
                <span className="arch-badge info" style={{ fontSize: 9.5 }}>{item.tag}</span>
              </div>
              <div style={{ fontSize: 11.8, color: '#dbeaf2', lineHeight: 1.38 }}>{item.prompt}</div>
              <div style={{ fontSize: 10, color: '#7dd3fc', marginTop: 5, fontFamily: 'var(--mono)' }}>
                {item.goal}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
        <input
          className="arch-input"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && runLive()}
          placeholder="Enter a question to execute the real RAG pipeline…"
        />
        <button className="arch-btn primary" onClick={() => runLive()} disabled={loading} style={{ flexShrink: 0 }}>
          <Play size={13} /> {loading ? 'Running…' : 'Execute Live'}
        </button>
      </div>

      {error && (
        <div className="arch-card" style={{ borderColor: 'rgba(248,113,113,0.45)', color: '#fca5a5' }}>
          Execution failed (real error — not simulated): {error}
        </div>
      )}

      {result && (
        <div className="arch-grid" style={{ gap: 14 }}>
          <div className="arch-grid cols-4">
            <div className="arch-card">
              <div className="arch-stat-label">Intent</div>
              <div style={{ marginTop: 6, fontFamily: 'var(--mono)', fontSize: 13, color: '#38bdf8' }}>
                {result.telemetry.intent}
              </div>
            </div>
            <div className="arch-card">
              <div className="arch-stat-label">Search Mode</div>
              <div style={{ marginTop: 6, fontFamily: 'var(--mono)', fontSize: 13, color: '#2dd4bf' }}>
                {result.telemetry.searchMode}
                {result.telemetry.mmrApplied ? ' + MMR' : ''}
              </div>
            </div>
            <div className="arch-card">
              <div className="arch-stat-label">Latency (ret / gen / tot)</div>
              <div style={{ marginTop: 6, fontFamily: 'var(--mono)', fontSize: 12.5 }}>
                {result.telemetry.retrievalLatencyMs} / {result.telemetry.generationLatencyMs} / {result.telemetry.totalResponseTimeMs} ms
              </div>
            </div>
            <div className="arch-card">
              <div className="arch-stat-label">Tokens (in / out)</div>
              <div style={{ marginTop: 6, fontFamily: 'var(--mono)', fontSize: 13 }}>
                {result.telemetry.inputTokens ?? '—'} / {result.telemetry.outputTokens ?? '—'}
              </div>
            </div>
          </div>

          <div className="arch-card">
            <h3>Generated Answer <span className="arch-badge ok" style={{ marginLeft: 8 }}>{result.telemetry.groundingDecision}</span></h3>
            <p style={{ color: '#e6f0f6', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{result.reply}</p>
          </div>

          <div className="arch-card">
            <h3>Retrieved Context Chunks ({result.telemetry.selectedChunks.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
              {result.telemetry.selectedChunks.map((c, idx) => {
                const isOpen = openChunk === c.id;
                return (
                  <div
                    key={c.id}
                    style={{ background: '#060e16', border: '1px solid var(--border)', borderRadius: 9, padding: '9px 12px', cursor: 'pointer' }}
                    onClick={() => setOpenChunk(isOpen ? null : c.id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 600 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                        [{idx + 1}] {c.title}
                      </span>
                      <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: '#34d399' }}>
                        sim:{c.similarityScore} | rrf:{c.rrfScore} | mmr:{c.mmrScore ?? '—'}
                      </span>
                    </div>
                    {isOpen && (
                      <div style={{ marginTop: 6, fontSize: 12, color: '#9bb4c4', lineHeight: 1.5 }}>
                        {c.heading && <div style={{ color: '#38bdf8', marginBottom: 3 }}>§ {c.heading}</div>}
                        {c.preview}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

