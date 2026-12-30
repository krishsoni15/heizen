import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ExtractedRequirements } from '../types';

interface Props {
  initial: ExtractedRequirements;
}

export const RequirementCard: React.FC<Props> = ({ initial }) => {
  const [editing, setEditing] = useState(false);
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savedScore, setSavedScore] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    company_name: initial.company_name || '',
    customer_name: initial.customer_name || '',
    email: initial.email || '',
    industry: initial.industry || '',
    current_system: initial.current_system || '',
    requirement: initial.business_problem || '',
    budget: initial.budget || '',
    timeline: initial.timeline || '',
  });

  const handleSubmit = async () => {
    if (!consent) {
      setError('Please check the demo consent box before saving.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          ai_summary: initial.ai_summary,
          suggested_features: initial.required_features,
          integrations: initial.integrations,
          consent: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || data.error || 'Could not save demo lead.');
      }
      setSavedScore(data.lead?.lead_score ?? 0);
      setEditing(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (savedScore !== null) {
    return (
      <div className="hz-req-card">
        <div className="hz-req-head">Demo Request Saved</div>
        <div className="hz-req-success">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}>
            <CheckCircle2 size={14} /> Saved locally (Lead Score: {savedScore}/100)
          </div>
          <div style={{ marginTop: 4 }}>
            This is a local demonstration submission only. No data was sent to Heizen.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="hz-req-card">
      <div className="hz-req-head">Project Requirements Summary</div>

      {editing ? (
        <div className="hz-req-grid">
          <div className="hz-req-field">
            <label>Company</label>
            <input value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} />
          </div>
          <div className="hz-req-field">
            <label>Your Name</label>
            <input value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} />
          </div>
          <div className="hz-req-field">
            <label>Email</label>
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@company.com" />
          </div>
          <div className="hz-req-field">
            <label>Industry</label>
            <input value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} />
          </div>
          <div className="hz-req-field">
            <label>Current System</label>
            <input value={form.current_system} onChange={(e) => setForm({ ...form, current_system: e.target.value })} />
          </div>
          <div className="hz-req-field">
            <label>Timeline</label>
            <input value={form.timeline} onChange={(e) => setForm({ ...form, timeline: e.target.value })} />
          </div>
          <div className="hz-req-field" style={{ gridColumn: '1 / -1' }}>
            <label>Requirement</label>
            <textarea rows={2} value={form.requirement} onChange={(e) => setForm({ ...form, requirement: e.target.value })} />
          </div>
        </div>
      ) : (
        <div style={{ fontSize: 12, lineHeight: 1.5 }}>
          {form.industry && <div><strong>Industry:</strong> {form.industry}</div>}
          {form.current_system && <div><strong>Current System:</strong> {form.current_system}</div>}
          {form.requirement && <div><strong>Problem:</strong> {form.requirement}</div>}
          {form.budget && <div><strong>Budget:</strong> {form.budget}</div>}
          {form.timeline && <div><strong>Timeline:</strong> {form.timeline}</div>}
        </div>
      )}

      {initial.required_features.length > 0 && (
        <div style={{ marginTop: 6 }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, color: '#5a6a74', textTransform: 'uppercase' }}>
            Recommended Features
          </div>
          <ul className="hz-req-list">
            {initial.required_features.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
        </div>
      )}

      <label className="hz-req-consent">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>I consent to saving this as a <strong>local demonstration lead</strong> (never sent to Heizen).</span>
      </label>

      {error && <div style={{ color: '#b91c1c', fontSize: 11, marginBottom: 6 }}>{error}</div>}

      <div className="hz-req-actions">
        <button className="hz-btn-secondary" onClick={() => setEditing((v) => !v)}>
          {editing ? 'Done' : 'Edit Requirements'}
        </button>
        <button className="hz-btn-primary" disabled={submitting} onClick={handleSubmit}>
          {submitting ? 'Saving…' : 'Request Consultation'}
        </button>
      </div>
    </div>
  );
};

