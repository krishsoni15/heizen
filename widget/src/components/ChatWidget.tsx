import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Copy,
  Check,
  Maximize2,
  Minimize2,
  Minus,
  Network,
  RotateCcw,
  Send,
  Square,
  ThumbsDown,
  ThumbsUp,
  RefreshCw,
} from 'lucide-react';
import { ChatMessage, Citation, HealthStatus, RagTraceTelemetry } from '../types';
import { MarkdownText } from './MarkdownText';
import { RequirementCard } from './RequirementCard';
import { DiagnosticCard } from './DiagnosticCard';
import { InspectorPanel } from './InspectorPanel';

/** Custom Heizen AI Brand Mark (replaces generic Sparkles icon) */
const HeizenBrandIcon: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M5 6.5L10 4.5V21.5L5 23.5V6.5Z"
      fill="currentColor"
    />
    <path
      d="M12.5 11.2L17.5 9.2V18.8L12.5 20.8V11.2Z"
      fill="currentColor"
      fillOpacity="0.82"
    />
    <path
      d="M20 4.5L23.5 6V22L20 23.5V4.5Z"
      fill="currentColor"
    />
    <circle cx="21.75" cy="4.25" r="2.25" fill="#7dd3fc" />
  </svg>
);

const QUICK_ACTIONS = [
  { id: 'solutions', label: '🔍 Explore Solutions', prompt: 'What supply chain and procurement AI solutions does Heizen offer?' },
  { id: 'diagnostic', label: '📊 Diagnose My Supply Chain', mode: 'diagnostic' as const },
  { id: 'roi', label: '💰 Calculate ROI', mode: 'roi' as const },
  { id: 'cases', label: '📄 Explore Case Studies', prompt: 'Show me Heizen case studies and real results.' },
  { id: 'book', label: '📅 Book a Diagnostic', prompt: 'I would like to book a diagnostic consultation for my procurement workflow.' },
];

function createId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export const ChatWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [latestTelemetry, setLatestTelemetry] = useState<RagTraceTelemetry | null>(null);
  const [activeToolCard, setActiveToolCard] = useState<'diagnostic' | 'roi' | null>(null);
  const [previewCitation, setPreviewCitation] = useState<Citation | null>(null);
  const [conversationState, setConversationState] = useState<Record<string, unknown>>({});
  const visibleSectionRef = useRef<{ sectionId: string; sectionHeading: string }>({
    sectionId: '',
    sectionHeading: '',
  });

  // Page-Aware RAG: track the currently visible website section using IntersectionObserver
  // Excludes chatbot Shadow DOM root, header, footer, and form inputs
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const candidates = Array.from(document.querySelectorAll('main section, main article, section[id]')).filter(
      (el) => !el.closest('#heizen-ai-root, header, footer, form'),
    );
    if (candidates.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length === 0) return;
        const el = visible[0].target as HTMLElement;
        const headingEl = el.querySelector('h1, h2, h3');
        const heading = (headingEl?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 120);
        visibleSectionRef.current = {
          sectionId: el.id || '',
          sectionHeading: heading,
        };
      },
      { threshold: [0.15, 0.35, 0.6] },
    );

    candidates.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const abortRef = useRef<AbortController | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const checkHealth = async () => {
    try {
      const res = await fetch('/api/health');
      if (!res.ok) throw new Error('offline');
      const data = (await res.json()) as HealthStatus;
      setHealth(data);
    } catch {
      setHealth(null);
    }
  };

  useEffect(() => {
    checkHealth();
    const timer = setInterval(checkHealth, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [messages, open]);

  const stopGeneration = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStreaming(false);
  };

  const resetChat = () => {
    stopGeneration();
    setMessages([]);
    setLatestTelemetry(null);
    setActiveToolCard(null);
    setPreviewCitation(null);
    setConversationState({});
    setInput('');
  };

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || streaming) return;

    setInput('');
    const userMsg: ChatMessage = {
      id: createId(),
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };
    const assistantId = createId();
    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };

    const historyPayload = messages
      .filter((m) => !m.error && m.content.trim().length > 0)
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: historyPayload,
          conversationState,
          pageContext: {
            url: window.location.pathname,
            title: document.title,
            sectionId: visibleSectionRef.current.sectionId,
            sectionHeading: visibleSectionRef.current.sectionHeading,
          },
        }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Request failed (${res.status})`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const frames = buffer.split('\n\n');
        buffer = frames.pop() || '';

        for (const frame of frames) {
          const eventMatch = frame.match(/^event:\s*(.+)$/m);
          const dataMatch = frame.match(/^data:\s*(.+)$/m);
          if (!eventMatch || !dataMatch) continue;
          const eventName = eventMatch[1].trim();
          let data: Record<string, any>;
          try {
            data = JSON.parse(dataMatch[1]);
          } catch {
            // Skip incomplete SSE JSON frame without crashing stream
            continue;
          }

          if (eventName === 'token' && data.delta) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, content: m.content + data.delta } : m,
              ),
            );
          } else if (eventName === 'meta') {
            if (data.telemetry) setLatestTelemetry(data.telemetry);
            if (data.conversationState) setConversationState(data.conversationState);
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? {
                      ...m,
                      citations: data.citations || [],
                      telemetry: data.telemetry,
                      requirements: data.requirements || null,
                      diagnosticReport: data.diagnosticReport || null,
                      suggestedFollowUps: data.suggestedFollowUps || [],
                      requiresCredentials: Boolean(data.requiresCredentials),
                    }
                  : m,
              ),
            );
          } else if (eventName === 'error') {
            throw new Error(data.message || 'Streaming error');
          }
        }
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId && !m.content
              ? { ...m, content: 'Generation stopped.' }
              : m,
          ),
        );
      } else {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content: `Unable to reach the assistant backend: ${(err as Error).message}`,
                  error: true,
                }
              : m,
          ),
        );
      }
    } finally {
      abortRef.current = null;
      setStreaming(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const setFeedback = (id: string, value: 'up' | 'down') => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, feedback: m.feedback === value ? null : value } : m)),
    );
  };

  const isOnline = health?.status === 'ok';
  const showDevInspector = health ? health.isDev : true;

  return (
    <>
      {!open && (
        <button className="hz-launcher" onClick={() => setOpen(true)} aria-label="Open Heizen AI assistant">
          <span className="hz-launcher-icon">
            <HeizenBrandIcon size={18} />
          </span>
          <span>Ask Heizen AI</span>
          <span className={`hz-launcher-status ${isOnline ? '' : 'offline'}`} />
        </button>
      )}

      {open && inspectorOpen && showDevInspector && (
        <InspectorPanel telemetry={latestTelemetry} onClose={() => setInspectorOpen(false)} />
      )}

      {open && (
        <div className={`hz-window ${expanded ? 'expanded' : ''}`} role="dialog" aria-label="Heizen AI Business Assistant">
          <div className="hz-header">
            <div className="hz-header-left">
              <div className="hz-avatar">
                <HeizenBrandIcon size={19} />
              </div>
              <div>
                <div className="hz-title">Heizen AI Assistant</div>
                <div className="hz-subtitle">
                  <span className={`hz-dot ${!isOnline ? 'err' : !health?.geminiConfigured ? 'warn' : ''}`} />
                  {!isOnline
                    ? 'Backend offline'
                    : health.geminiConfigured
                      ? 'Online • AI Assistant'
                      : 'Online • Retrieval Ready'}
                </div>
              </div>
            </div>

            <div className="hz-header-actions">
              {showDevInspector && (
                <>
                  <a
                    href="/architecture"
                    className="hz-icon-btn"
                    title="Explore Architecture & 10 Demo Prompts"
                  >
                    <Network size={14} />
                  </a>
                  <button
                    className={`hz-icon-btn ${inspectorOpen ? 'active' : ''}`}
                    onClick={() => setInspectorOpen((v) => !v)}
                    title="Toggle AI Inspector (Dev)"
                  >
                    <Activity size={15} />
                  </button>
                </>
              )}
              <button className="hz-icon-btn" onClick={resetChat} title="New chat">
                <RotateCcw size={14} />
              </button>
              <button
                className="hz-icon-btn"
                onClick={() => setExpanded((v) => !v)}
                title={expanded ? 'Compact view' : 'Expand window'}
              >
                {expanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              </button>
              <button className="hz-icon-btn" onClick={() => setOpen(false)} title="Minimize">
                <Minus size={16} />
              </button>
            </div>
          </div>

          {isOnline && !health?.geminiConfigured && (
            <div className="hz-banner">
              <span>
                Add <code>GEMINI_API_KEY</code> in <code>backend/.env</code> for live Gemini responses &amp; embeddings.
              </span>
            </div>
          )}

          <div className="hz-body" ref={bodyRef}>
            {messages.length === 0 && !activeToolCard ? (
              <div className="hz-welcome">
                <div className="hz-welcome-card">
                  <div className="hz-welcome-eyebrow">Independent Demo Assistant</div>
                  <h3 className="hz-welcome-title">What would you like to build?</h3>
                  <p className="hz-welcome-text">
                    Explore Heizen&apos;s supply chain AI capabilities, run a preliminary diagnostic with
                    estimated ROI, or scope your workflow before booking a consultation.
                  </p>
                </div>

                <div className="hz-suggestions">
                  {QUICK_ACTIONS.map((action, i) => (
                    <button
                      key={action.id}
                      className={`hz-suggestion-btn ${i === 4 ? 'full' : ''}`}
                      onClick={() => {
                        if ('mode' in action && action.mode) {
                          setActiveToolCard(action.mode);
                        } else if (action.prompt) {
                          sendMessage(action.prompt);
                        }
                      }}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg, idx) => (
                  <div key={msg.id} className={`hz-msg-row ${msg.role}`}>
                    <div className={`hz-bubble ${msg.role} ${msg.error ? 'error' : ''}`}>
                      {msg.role === 'assistant' ? (
                        msg.content ? (
                          <MarkdownText
                            content={msg.content}
                            citations={msg.citations}
                            onSelectCitation={(c) =>
                              setPreviewCitation((prev) => (prev?.index === c.index && prev?.title === c.title ? null : c))
                            }
                          />
                        ) : (
                          <div className="hz-typing">
                            <span />
                            <span />
                            <span />
                          </div>
                        )
                      ) : (
                        msg.content
                      )}
                    </div>

                    {msg.role === 'assistant' && msg.citations && msg.citations.length > 0 && (
                      <div className="hz-citations">
                        <div className="hz-citations-label">Sources</div>
                        {msg.citations.map((c) => (
                          <a key={c.index} href={c.localUrl || c.sourceUrl} className="hz-source-card">
                            <span className="hz-source-title">
                              [{c.index}] {c.title}
                            </span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                              <span className="hz-source-score">{Math.round(c.score * 100)}%</span>
                              <ArrowUpRight size={12} />
                            </span>
                          </a>
                        ))}
                      </div>
                    )}

                    {msg.role === 'assistant' && msg.diagnosticReport && (
                      <DiagnosticCard initialReport={msg.diagnosticReport} mode="diagnostic" />
                    )}

                    {msg.role === 'assistant' && msg.requirements?.ready_for_summary && (
                      <RequirementCard initial={msg.requirements} />
                    )}

                    {msg.role === 'assistant' &&
                      msg.suggestedFollowUps &&
                      msg.suggestedFollowUps.length > 0 &&
                      idx === messages.length - 1 &&
                      !streaming && (
                        <div className="hz-followups">
                          {msg.suggestedFollowUps.map((f) => (
                            <button
                              key={f}
                              className="hz-followup-chip"
                              onClick={() => {
                                if (/roi/i.test(f)) setActiveToolCard('roi');
                                else if (/diagnos/i.test(f)) setActiveToolCard('diagnostic');
                                else sendMessage(f);
                              }}
                            >
                              {f}
                            </button>
                          ))}
                        </div>
                      )}

                    {msg.role === 'assistant' && msg.content && !(streaming && idx === messages.length - 1) && (
                      <div className="hz-msg-actions">
                        <button
                          className="hz-action-btn"
                          onClick={() => handleCopy(msg.id, msg.content)}
                          title="Copy response"
                        >
                          {copiedId === msg.id ? <Check size={12} /> : <Copy size={12} />}
                          {copiedId === msg.id ? 'Copied' : 'Copy'}
                        </button>
                        <button
                          className={`hz-action-btn ${msg.feedback === 'up' ? 'active' : ''}`}
                          onClick={() => setFeedback(msg.id, 'up')}
                          title="Helpful"
                        >
                          <ThumbsUp size={12} />
                        </button>
                        <button
                          className={`hz-action-btn ${msg.feedback === 'down' ? 'active' : ''}`}
                          onClick={() => setFeedback(msg.id, 'down')}
                          title="Not helpful"
                        >
                          <ThumbsDown size={12} />
                        </button>
                        {msg.error && idx > 0 && (
                          <button
                            className="hz-action-btn"
                            onClick={() => sendMessage(messages[idx - 1]?.content)}
                            title="Retry"
                          >
                            <RefreshCw size={12} /> Retry
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {previewCitation && (
                  <div className="hz-source-preview">
                    <div className="hz-source-preview-head">
                      <span>[{previewCitation.index}] {previewCitation.title}</span>
                      <button
                        className="hz-action-btn"
                        onClick={() => setPreviewCitation(null)}
                        style={{ padding: '2px 5px' }}
                      >
                        ✕
                      </button>
                    </div>
                    {previewCitation.heading && (
                      <div style={{ fontSize: 10.5, fontWeight: 600, color: '#30647e', marginBottom: 3 }}>
                        {previewCitation.heading}
                      </div>
                    )}
                    <div>{previewCitation.snippet}</div>
                    <a
                      href={previewCitation.localUrl || previewCitation.sourceUrl}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 3, marginTop: 6, fontSize: 11, fontWeight: 600, color: '#0e3e56' }}
                    >
                      Open page <ArrowUpRight size={11} />
                    </a>
                  </div>
                )}

                {activeToolCard && (
                  <DiagnosticCard mode={activeToolCard} />
                )}
              </>
            )}
          </div>

          <div className="hz-footer">
            <div className="hz-input-wrap">
              <textarea
                ref={inputRef}
                className="hz-textarea"
                rows={1}
                placeholder="Ask about Heizen or describe your project…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
              />
              {streaming ? (
                <button className="hz-send-btn stop" onClick={stopGeneration} title="Stop generating">
                  <Square size={14} fill="currentColor" />
                </button>
              ) : (
                <button
                  className="hz-send-btn"
                  disabled={!input.trim()}
                  onClick={() => sendMessage()}
                  title="Send message"
                >
                  <Send size={15} />
                </button>
              )}
            </div>
            <div className="hz-footer-note">
              <span>Enter to send • Shift+Enter for newline</span>
              {showDevInspector && <a href="/admin">Leads Admin →</a>}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

