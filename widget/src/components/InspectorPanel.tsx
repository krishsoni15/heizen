import React, { useState } from 'react';
import { Activity, ChevronDown, ChevronRight, X } from 'lucide-react';
import { RagTraceTelemetry } from '../types';

interface Props {
  telemetry: RagTraceTelemetry | null;
  onClose: () => void;
}

export const InspectorPanel: React.FC<Props> = ({ telemetry, onClose }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="hz-inspector" role="dialog" aria-label="AI RAG Inspector">
      <div className="hz-inspector-head">
        <div className="hz-inspector-title">
          <Activity size={14} /> AI Inspector (Dev Only)
        </div>
        <button className="hz-icon-btn" onClick={onClose} title="Close Inspector">
          <X size={15} />
        </button>
      </div>

      <div className="hz-inspector-body">
        {!telemetry ? (
          <div style={{ color: '#8aa3b1', lineHeight: 1.5 }}>
            Ask a question in the chat to inspect real-time RAG execution, retrieval scores, latency, and grounding decisions.
          </div>
        ) : (
          <>
            <div>
              <div className="hz-kv-label" style={{ marginBottom: 5 }}>Execution Pipeline</div>
              <div className="hz-pipeline">
                {(['question', 'embedding', 'retrieval', 'ranking', 'context', 'generation'] as const).map((stage, i) => (
                  <React.Fragment key={stage}>
                    <span className={`hz-stage ${telemetry.pipelineStages[stage] ? 'done' : ''}`}>
                      {stage}
                    </span>
                    {i < 5 && <span style={{ color: '#5b7686', fontSize: 10 }}>→</span>}
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="hz-kv">
              <div className="hz-kv-label">User Query</div>
              <div className="hz-kv-val">{telemetry.query}</div>
            </div>

            {telemetry.rewrittenQuery && telemetry.rewrittenQuery !== telemetry.query && (
              <div className="hz-kv">
                <div className="hz-kv-label">Rewritten Search Query</div>
                <div className="hz-kv-val" style={{ color: '#7dd3fc' }}>{telemetry.rewrittenQuery}</div>
              </div>
            )}

            <div className="hz-kv-grid">
              <div className="hz-kv">
                <div className="hz-kv-label">Intent</div>
                <div className="hz-kv-val">{telemetry.intent}</div>
              </div>
              <div className="hz-kv">
                <div className="hz-kv-label">Grounding</div>
                <div className="hz-kv-val">{telemetry.groundingDecision}</div>
              </div>
              <div className="hz-kv">
                <div className="hz-kv-label">Search Mode / MMR</div>
                <div className="hz-kv-val">
                  {telemetry.searchMode} {telemetry.mmrApplied ? '• MMR' : ''} {telemetry.caseStudyBoostApplied ? '• CS Boost' : ''}
                </div>
              </div>
              <div className="hz-kv">
                <div className="hz-kv-label">Chunk / Overlap</div>
                <div className="hz-kv-val">
                  {telemetry.chunkSizeTokens ?? 400}t / {telemetry.chunkOverlapTokens ?? 80}t
                </div>
              </div>
              <div className="hz-kv">
                <div className="hz-kv-label">Candidates → Top</div>
                <div className="hz-kv-val">
                  {telemetry.totalRetrievedChunks} → {telemetry.selectedChunks.length}
                  {' '} (v:{telemetry.vectorCandidateCount} / k:{telemetry.keywordCandidateCount})
                </div>
              </div>
              <div className="hz-kv">
                <div className="hz-kv-label">Tool / Lead Status</div>
                <div className="hz-kv-val">
                  {telemetry.toolStatus} • {telemetry.leadCreationStatus || 'not-triggered'}
                </div>
              </div>
              {telemetry.pageUrl && (
                <div className="hz-kv">
                  <div className="hz-kv-label">Current Page</div>
                  <div className="hz-kv-val">{telemetry.pageUrl}</div>
                </div>
              )}
              {telemetry.visibleSection && (
                <div className="hz-kv">
                  <div className="hz-kv-label">Visible Section</div>
                  <div className="hz-kv-val">{telemetry.visibleSection}</div>
                </div>
              )}
              {telemetry.fallbackReason && (
                <div className="hz-kv" style={{ gridColumn: '1 / -1' }}>
                  <div className="hz-kv-label">Fallback Reason</div>
                  <div className="hz-kv-val" style={{ color: '#fbbf24' }}>{telemetry.fallbackReason}</div>
                </div>
              )}
              <div className="hz-kv">
                <div className="hz-kv-label">Model / Temp</div>
                <div className="hz-kv-val">{telemetry.modelName} / {telemetry.temperature}</div>
              </div>
              <div className="hz-kv">
                <div className="hz-kv-label">Embedding</div>
                <div className="hz-kv-val">
                  {telemetry.embeddingModel}
                  {telemetry.embeddingDimensions ? ` (${telemetry.embeddingDimensions}d)` : ''}
                </div>
              </div>
              <div className="hz-kv">
                <div className="hz-kv-label">Latency (ms)</div>
                <div className="hz-kv-val">
                  ret: {telemetry.retrievalLatencyMs} | gen: {telemetry.generationLatencyMs} | tot: {telemetry.totalResponseTimeMs}
                </div>
              </div>
              <div className="hz-kv">
                <div className="hz-kv-label">Tokens (in / out)</div>
                <div className="hz-kv-val">
                  {telemetry.inputTokens ?? '—'} / {telemetry.outputTokens ?? '—'}
                </div>
              </div>
            </div>

            <div>
              <div className="hz-kv-label" style={{ marginBottom: 6 }}>
                Selected Context Chunks ({telemetry.selectedChunks.length})
              </div>
              {telemetry.selectedChunks.length === 0 ? (
                <div style={{ color: '#8aa3b1', fontSize: 11 }}>No chunks selected.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {telemetry.selectedChunks.map((chunk, idx) => {
                    const isOpen = expandedId === chunk.id;
                    return (
                      <div
                        key={chunk.id}
                        className="hz-chunk-card"
                        onClick={() => setExpandedId(isOpen ? null : chunk.id)}
                      >
                        <div className="hz-chunk-head">
                          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            {isOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                            [{idx + 1}] {chunk.title}
                          </span>
                          <span style={{ color: '#6ee7b7' }}>
                            {(chunk.similarityScore * 100).toFixed(0)}%
                          </span>
                        </div>
                        <div className="hz-chunk-meta">
                          rrf: {chunk.rrfScore} | vec: {chunk.vectorScore ?? '—'} | kw: {chunk.keywordScore ?? '—'}
                        </div>
                        {isOpen && (
                          <div className="hz-chunk-preview">
                            {chunk.heading && <div style={{ color: '#accbd2', marginBottom: 3 }}>§ {chunk.heading}</div>}
                            {chunk.preview}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

