import React, { useState } from 'react';
import { BarChart3, CheckCircle2, Download } from 'lucide-react';
import { DiagnosticReport } from '../types';

interface Props {
  initialReport?: DiagnosticReport | null;
  mode?: 'diagnostic' | 'roi';
}

export const DiagnosticCard: React.FC<Props> = ({ initialReport, mode = 'diagnostic' }) => {
  const [processType, setProcessType] = useState('purchase_orders');
  const [monthlyVolume, setMonthlyVolume] = useState(initialReport?.inputs.monthlyVolume ?? 5000);
  const [minutesPerItem, setMinutesPerItem] = useState(initialReport?.inputs.minutesPerItem ?? 15);
  const [teamSize, setTeamSize] = useState(initialReport?.inputs.teamSize ?? 10);
  const [automationPct, setAutomationPct] = useState(initialReport?.inputs.automationRatePct ?? 70);
  const [hourlyCostUsd, setHourlyCostUsd] = useState(initialReport?.inputs.hourlyCostUsd ?? 35);

  const [report, setReport] = useState<DiagnosticReport | null>(initialReport || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [email, setEmail] = useState('');
  const [savedScore, setSavedScore] = useState<number | null>(null);

  const runCalculation = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/diagnostic/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          processType,
          monthlyVolume: Number(monthlyVolume),
          minutesPerItem: Number(minutesPerItem),
          teamSize: Number(teamSize),
          automationRate: Number(automationPct) / 100,
          hourlyCostUsd: Number(hourlyCostUsd),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Calculation failed');
      setReport(data as DiagnosticReport);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = () => {
    if (!report) return;
    const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Heizen AI Demo — Supply Chain Diagnostic Report</title>
<style>body{font-family:-apple-system,sans-serif;max-width:720px;margin:40px auto;color:#1c2429;line-height:1.5}
h1{color:#0e3e56;margin-bottom:4px}table{width:100%;border-collapse:collapse;margin:18px 0}
th,td{padding:10px 12px;border:1px solid #d7e2e7;text-align:left}th{background:#f3f7f9;color:#0e3e56}
.note{font-size:12px;color:#5a6a74;background:#fbf9f4;padding:12px;border-left:3px solid #30647e}</style></head>
<body>
<h1>Supply Chain Diagnostic Report</h1>
<p><strong>Workflow:</strong> ${report.processLabel} • <strong>Generated:</strong> ${new Date(report.generatedAt).toLocaleString()}</p>
<table>
<tr><th>Metric</th><th>Result</th></tr>
<tr><td>Monthly Volume</td><td>${report.inputs.monthlyVolume.toLocaleString()} items</td></tr>
<tr><td>Manual Time per Item</td><td>${report.inputs.minutesPerItem} min</td></tr>
<tr><td>Team Size</td><td>${report.inputs.teamSize} employees</td></tr>
<tr><td>Monthly Manual Effort</td><td>${report.metrics.monthlyManualHours.toLocaleString()} hours</td></tr>
<tr><td>Assumed Automation Potential</td><td>${report.inputs.automationRatePct}% (assumption)</td></tr>
<tr><td>Estimated Monthly Time Saved</td><td><strong>${report.metrics.estimatedMonthlyHoursSaved.toLocaleString()} hours</strong></td></tr>
<tr><td>Estimated Annual Time Saved</td><td><strong>${report.metrics.estimatedAnnualHoursSaved.toLocaleString()} hours</strong></td></tr>
<tr><td>Estimated FTE Capacity Freed</td><td>${report.metrics.estimatedFteCapacityFreed} FTE</td></tr>
<tr><td>Estimated Annual Cost Savings</td><td><strong>$${report.metrics.estimatedAnnualSavingsUsd.toLocaleString()}/year</strong></td></tr>
</table>
<h3>Recommended Solutions</h3>
<ul>${report.recommendedSolutions.map((s) => `<li>${s}</li>`).join('')}</ul>
<div class="note"><strong>Assumptions & Demo Notice:</strong><ul>${report.assumptions.map((a) => `<li>${a}</li>`).join('')}</ul>
Independent demonstration report — calculations performed deterministically by backend API.</div>
</body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `heizen-diagnostic-report-${Date.now()}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const requestDiagnosticLead = async () => {
    if (!report) return;
    if (!consent) {
      setError('Please tick the demo consent checkbox first.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email || null,
          industry: 'Supply Chain & Procurement',
          requirement: `${report.processLabel}: ${report.inputs.monthlyVolume.toLocaleString()}/mo @ ${report.inputs.minutesPerItem} min/item (${report.inputs.teamSize} employees). Est. ${report.metrics.estimatedMonthlyHoursSaved.toLocaleString()} hrs/mo saved.`,
          current_system: 'Manual workflow (diagnostic estimate)',
          ai_summary: `Preliminary diagnostic calculated via backend: ${report.metrics.monthlyManualHours.toLocaleString()} hrs/mo manual effort; ${report.inputs.automationRatePct}% automation assumption = ${report.metrics.estimatedAnnualHoursSaved.toLocaleString()} hrs/yr saved ($${report.metrics.estimatedAnnualSavingsUsd.toLocaleString()}/yr).`,
          suggested_features: report.recommendedSolutions,
          consent: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not save demo lead');
      setSavedScore(data.lead?.lead_score ?? 0);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hz-diag-card">
      <div className="hz-diag-head">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <BarChart3 size={14} />
          {mode === 'roi' ? 'Procurement ROI Calculator' : 'Supply Chain Diagnostic Report'}
        </span>
        <span className="hz-diag-badge">Backend Math</span>
      </div>

      <div className="hz-diag-grid">
        <div className="hz-req-field" style={{ gridColumn: '1 / -1' }}>
          <label>Workflow</label>
          <select value={processType} onChange={(e) => setProcessType(e.target.value)} className="hz-select">
            <option value="purchase_orders">Purchase Order Processing</option>
            <option value="invoices">Invoice Reconciliation &amp; Matching</option>
            <option value="rfq_quotes">RFQ &amp; Quote Comparison</option>
            <option value="inventory">Inventory &amp; Warehouse Management</option>
            <option value="supplier_followups">Supplier Follow-ups</option>
          </select>
        </div>
        <div className="hz-req-field">
          <label>Monthly Volume</label>
          <input type="number" min={1} value={monthlyVolume} onChange={(e) => setMonthlyVolume(Number(e.target.value))} />
        </div>
        <div className="hz-req-field">
          <label>Time / Item (min)</label>
          <input type="number" min={0.5} step={0.5} value={minutesPerItem} onChange={(e) => setMinutesPerItem(Number(e.target.value))} />
        </div>
        <div className="hz-req-field">
          <label>Team Size</label>
          <input type="number" min={1} value={teamSize} onChange={(e) => setTeamSize(Number(e.target.value))} />
        </div>
        <div className="hz-req-field">
          <label>Automation % (Assumption)</label>
          <input type="number" min={10} max={90} value={automationPct} onChange={(e) => setAutomationPct(Number(e.target.value))} />
        </div>
        <div className="hz-req-field" style={{ gridColumn: '1 / -1' }}>
          <label>Hourly Labor Cost USD (Assumption)</label>
          <input type="number" min={5} max={500} value={hourlyCostUsd} onChange={(e) => setHourlyCostUsd(Number(e.target.value))} />
        </div>
      </div>

      <button className="hz-btn-primary" style={{ width: '100%', marginTop: 8 }} onClick={runCalculation} disabled={loading}>
        {loading ? 'Calculating…' : report ? 'Recalculate Report' : 'Generate Diagnostic Report'}
      </button>

      {report && (
        <div className="hz-diag-results">
          <table className="hz-diag-table">
            <tbody>
              <tr>
                <td>Monthly manual effort</td>
                <td><strong>{report.metrics.monthlyManualHours.toLocaleString()} hrs</strong></td>
              </tr>
              <tr>
                <td>Automation assumption</td>
                <td><strong>{report.inputs.automationRatePct}%</strong></td>
              </tr>
              <tr className="highlight">
                <td>Est. monthly time saved</td>
                <td><strong>{report.metrics.estimatedMonthlyHoursSaved.toLocaleString()} hrs</strong></td>
              </tr>
              <tr className="highlight">
                <td>Est. annual time saved</td>
                <td><strong>{report.metrics.estimatedAnnualHoursSaved.toLocaleString()} hrs</strong></td>
              </tr>
              <tr>
                <td>Est. FTE capacity freed</td>
                <td><strong>{report.metrics.estimatedFteCapacityFreed} FTE</strong></td>
              </tr>
              <tr className="highlight">
                <td>Est. annual savings</td>
                <td><strong>${report.metrics.estimatedAnnualSavingsUsd.toLocaleString()}/yr</strong></td>
              </tr>
            </tbody>
          </table>

          <div style={{ fontSize: 10.5, fontWeight: 700, color: '#5a6a74', textTransform: 'uppercase', marginTop: 8 }}>
            Recommended Solutions
          </div>
          <ul className="hz-req-list">
            {report.recommendedSolutions.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>

          <div className="hz-diag-note">
            Preliminary estimate based on {report.inputs.automationRatePct}% automation assumption &amp; ${report.inputs.hourlyCostUsd}/hr labor cost.
          </div>

          {savedScore !== null ? (
            <div className="hz-req-success">
              <CheckCircle2 size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
              Demo diagnostic request saved locally (Score: <strong>{savedScore}/100</strong>). Never sent to Heizen.
            </div>
          ) : (
            <>
              <div className="hz-req-field" style={{ marginTop: 8 }}>
                <label>Email (optional, for demo lead)</label>
                <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" />
              </div>
              <label className="hz-req-consent">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span>Save as local <strong>demo diagnostic request</strong> (never sent to Heizen).</span>
              </label>
              <div className="hz-req-actions">
                <button className="hz-btn-secondary" onClick={downloadReport} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Download size={12} /> Report
                </button>
                <button className="hz-btn-primary" onClick={requestDiagnosticLead} disabled={loading}>
                  Request Diagnostic
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {error && <div style={{ color: '#b91c1c', fontSize: 11, marginTop: 6 }}>{error}</div>}
    </div>
  );
};

