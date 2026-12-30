import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, StepForward, X } from 'lucide-react';
import { ARCH_EDGES, ARCH_NODES, ArchNode } from '../data';

const SIM_STEPS = [
  'website',
  'widget',
  'controller',
  'chatservice',
  'embedding',
  'retrieval',
  'db',
  'prompts',
  'gemini',
  'diagnostic',
  'leads',
];

const LAYER_LABELS: Array<{ label: string; y: number; color: string }> = [
  { label: 'FRONTEND LAYER', y: 36, color: '#38bdf8' },
  { label: 'BACKEND LAYER (NestJS)', y: 141, color: '#2dd4bf' },
  { label: 'AI INTELLIGENCE LAYER', y: 248, color: '#818cf8' },
  { label: 'DATA LAYER', y: 354, color: '#34d399' },
  { label: 'EXTERNAL SERVICES', y: 451, color: '#fbbf24' },
];

export const SystemDiagram: React.FC = () => {
  const [selected, setSelected] = useState<ArchNode | null>(null);
  const [simIndex, setSimIndex] = useState<number>(-1);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setSimIndex((prev) => {
        if (prev + 1 >= SIM_STEPS.length) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 900);
    return () => clearInterval(t);
  }, [playing]);

  const activeNodeId = simIndex >= 0 ? SIM_STEPS[simIndex] : null;
  const visitedIds = new Set(simIndex >= 0 ? SIM_STEPS.slice(0, simIndex + 1) : []);

  const nodeMap = new Map(ARCH_NODES.map((n) => [n.id, n]));

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <button
          className="arch-btn primary"
          onClick={() => {
            if (simIndex === -1 || simIndex >= SIM_STEPS.length - 1) setSimIndex(0);
            setPlaying((p) => !p);
          }}
        >
          {playing ? <Pause size={13} /> : <Play size={13} />}
          {playing ? 'Pause' : simIndex >= 0 && simIndex < SIM_STEPS.length - 1 ? 'Resume' : 'Simulate Request'}
        </button>
        <button
          className="arch-btn"
          onClick={() => {
            setPlaying(false);
            setSimIndex((prev) => Math.min(SIM_STEPS.length - 1, prev + 1));
          }}
        >
          <StepForward size={13} /> Step
        </button>
        <button
          className="arch-btn"
          onClick={() => {
            setPlaying(false);
            setSimIndex(-1);
          }}
        >
          <RotateCcw size={13} /> Replay / Reset
        </button>
        {activeNodeId && (
          <span className="arch-badge info">
            Step {simIndex + 1}/{SIM_STEPS.length}: {nodeMap.get(activeNodeId)?.label}
          </span>
        )}
      </div>

      <div className="arch-diagram-box">
        <svg viewBox="0 0 820 540" width="100%" style={{ minWidth: 680, display: 'block' }}>
          <defs>
            <marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#476e85" />
            </marker>
            <marker id="arrow-active" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#2dd4bf" />
            </marker>
          </defs>

          {LAYER_LABELS.map((l) => (
            <g key={l.label}>
              <rect
                x={12}
                y={l.y - 14}
                width={796}
                height={92}
                rx={10}
                fill="rgba(19,40,60,0.22)"
                stroke="rgba(148,197,224,0.08)"
              />
              <text
                x={24}
                y={l.y + 2}
                fill={l.color}
                fontSize={9.5}
                fontWeight={700}
                fontFamily="ui-monospace, monospace"
                letterSpacing="0.08em"
              >
                {l.label}
              </text>
            </g>
          ))}

          {ARCH_EDGES.map(([fromId, toId]) => {
            const from = nodeMap.get(fromId);
            const to = nodeMap.get(toId);
            if (!from || !to) return null;
            const x1 = from.x + from.w / 2;
            const y1 = from.y + from.h / 2;
            const x2 = to.x + to.w / 2;
            const y2 = to.y + to.h / 2;
            const isActive = visitedIds.has(fromId) && visitedIds.has(toId);
            return (
              <line
                key={`${fromId}-${toId}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={isActive ? '#2dd4bf' : 'rgba(148,197,224,0.25)'}
                strokeWidth={isActive ? 2.2 : 1.2}
                className={isActive ? 'arch-edge-animated' : ''}
                markerEnd={isActive ? 'url(#arrow-active)' : 'url(#arrow)'}
              />
            );
          })}

          {ARCH_NODES.map((n) => {
            const isCurrent = activeNodeId === n.id;
            const isVisited = visitedIds.has(n.id);
            const isSelected = selected?.id === n.id;
            return (
              <g key={n.id} onClick={() => setSelected(n)}>
                <rect
                  x={n.x}
                  y={n.y}
                  width={n.w}
                  height={n.h}
                  rx={10}
                  className="arch-node-rect"
                  fill={isCurrent ? '#123d4d' : isSelected ? '#15344f' : '#0f2030'}
                  stroke={
                    isCurrent
                      ? '#2dd4bf'
                      : isSelected
                        ? '#38bdf8'
                        : isVisited
                          ? '#34d399'
                          : 'rgba(148,197,224,0.26)'
                  }
                  strokeWidth={isCurrent || isSelected ? 2.2 : 1.2}
                />
                <text
                  x={n.x + n.w / 2}
                  y={n.y + 25}
                  textAnchor="middle"
                  fill="#e6f0f6"
                  fontSize={12.5}
                  fontWeight={700}
                  style={{ pointerEvents: 'none' }}
                >
                  {n.label}
                </text>
                <text
                  x={n.x + n.w / 2}
                  y={n.y + 42}
                  textAnchor="middle"
                  fill="#8ea9ba"
                  fontSize={10}
                  fontFamily="ui-monospace, monospace"
                  style={{ pointerEvents: 'none' }}
                >
                  {n.sublabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div style={{ marginTop: 8, fontSize: 12, color: '#8ea9ba' }}>
        Click any component node above to open its real file path, function name, code snippet, and trade-offs.
      </div>

      {selected && (
        <div className="arch-drawer-bg" onClick={(e) => e.target === e.currentTarget && setSelected(null)}>
          <div className="arch-drawer">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <div className="arch-eyebrow">{selected.layer} layer</div>
                <h2 style={{ margin: 0, fontSize: 20 }}>{selected.label}</h2>
              </div>
              <button className="arch-btn" onClick={() => setSelected(null)}><X size={14} /></button>
            </div>
            <div className="arch-grid" style={{ gap: 10 }}>
              <div className="arch-card"><h3>What it does</h3><p>{selected.purpose}</p></div>
              <div className="arch-card"><h3>Why it is needed</h3><p>{selected.whyNeeded}</p></div>
              <div className="arch-card"><h3>Input → Output</h3><p>{selected.input} → {selected.output}</p></div>
              <div className="arch-card">
                <h3>Implementation</h3>
                <p style={{ fontFamily: 'var(--mono)', fontSize: 11.5, color: '#38bdf8' }}>
                  {selected.filePath} • {selected.symbol}
                </p>
                <pre className="arch-code">{selected.snippet}</pre>
              </div>
              <div className="arch-card"><h3>Alternative</h3><p>{selected.alternative}</p></div>
              <div className="arch-card"><h3>Trade-off</h3><p>{selected.tradeOff}</p></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

