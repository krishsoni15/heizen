import { Injectable } from '@nestjs/common';

export type DiagnosticProcessType =
  | 'purchase_orders'
  | 'invoices'
  | 'rfq_quotes'
  | 'inventory'
  | 'supplier_followups'
  | 'general';

export interface DiagnosticInput {
  processType?: DiagnosticProcessType;
  monthlyVolume: number;
  minutesPerItem: number;
  teamSize?: number;
  automationRate?: number; // 0.1 to 0.95 (default 0.70 — clearly labeled assumption)
  hourlyCostUsd?: number; // optional (default 35 — clearly labeled assumption)
}

export interface DiagnosticReport {
  processLabel: string;
  inputs: {
    monthlyVolume: number;
    minutesPerItem: number;
    teamSize: number;
    automationRatePct: number;
    hourlyCostUsd: number;
  };
  metrics: {
    monthlyManualHours: number;
    annualManualHours: number;
    estimatedMonthlyHoursSaved: number;
    estimatedAnnualHoursSaved: number;
    estimatedFteCapacityFreed: number;
    estimatedMonthlySavingsUsd: number;
    estimatedAnnualSavingsUsd: number;
  };
  assumptions: string[];
  recommendedSolutions: string[];
  generatedAt: string;
}

const PROCESS_LABELS: Record<DiagnosticProcessType, string> = {
  purchase_orders: 'Purchase Order Processing',
  invoices: 'Invoice Reconciliation & Matching',
  rfq_quotes: 'RFQ & Quote Comparison',
  inventory: 'Inventory & Warehouse Management',
  supplier_followups: 'Supplier Follow-ups & Onboarding',
  general: 'Procurement & Supply Chain Workflow',
};

const SOLUTIONS_BY_PROCESS: Record<DiagnosticProcessType, string[]> = {
  purchase_orders: [
    'Automated purchase order processing',
    'Invoice reconciliation',
    'Three-way matching (PO / GRN / Invoice)',
    'Supplier communication automation',
  ],
  invoices: [
    'Automated three-way matching',
    'Invoice exception detection & routing',
    'ERP & accounting reconciliation',
    'Human-in-the-loop approval guardrails',
  ],
  rfq_quotes: [
    'RFQ drafting & vendor outreach automation',
    'Automated multi-bid quotation comparison',
    'Weighted supplier scorecard evaluation',
    'Audit-logged negotiation workflows',
  ],
  inventory: [
    'Cross-warehouse inventory visibility',
    'Low-stock & exception alerts',
    'Demand & replenishment workflow automation',
    'ERP & spreadsheet integration',
  ],
  supplier_followups: [
    'Automated email follow-up sequences',
    'Supplier onboarding document checks',
    'Exception tracking & escalation',
    'Unified supplier communication log',
  ],
  general: [
    'Workflow mapping & bottleneck audit',
    'Custom ERP-integrated AI automation',
    'Exception monitoring & human approvals',
    'Operational reporting dashboard',
  ],
};

function clamp(num: number, min: number, max: number): number {
  if (!Number.isFinite(num)) return min;
  return Math.min(max, Math.max(min, num));
}

/**
 * Deterministic backend Supply Chain Diagnostic & ROI calculator.
 * All math happens in TypeScript — NEVER delegated to the LLM.
 */
@Injectable()
export class DiagnosticService {
  calculate(input: DiagnosticInput): DiagnosticReport {
    const processType: DiagnosticProcessType =
      input.processType && PROCESS_LABELS[input.processType] ? input.processType : 'general';

    const monthlyVolume = Math.round(clamp(Number(input.monthlyVolume || 0), 1, 10_000_000));
    const minutesPerItem = clamp(Number(input.minutesPerItem || 0), 0.5, 600);
    const teamSize = Math.round(clamp(Number(input.teamSize || 1), 1, 10_000));
    const automationRate = clamp(Number(input.automationRate ?? 0.7), 0.1, 0.9);
    const hourlyCostUsd = clamp(Number(input.hourlyCostUsd ?? 35), 5, 500);

    const monthlyManualHours = (monthlyVolume * minutesPerItem) / 60;
    const annualManualHours = monthlyManualHours * 12;
    const estimatedMonthlyHoursSaved = monthlyManualHours * automationRate;
    const estimatedAnnualHoursSaved = estimatedMonthlyHoursSaved * 12;
    const estimatedFteCapacityFreed = estimatedMonthlyHoursSaved / 160;
    const estimatedMonthlySavingsUsd = estimatedMonthlyHoursSaved * hourlyCostUsd;
    const estimatedAnnualSavingsUsd = estimatedAnnualSavingsUsdRound(estimatedMonthlySavingsUsd * 12);

    return {
      processLabel: PROCESS_LABELS[processType],
      inputs: {
        monthlyVolume,
        minutesPerItem: Number(minutesPerItem.toFixed(1)),
        teamSize,
        automationRatePct: Math.round(automationRate * 100),
        hourlyCostUsd: Math.round(hourlyCostUsd),
      },
      metrics: {
        monthlyManualHours: Math.round(monthlyManualHours),
        annualManualHours: Math.round(annualManualHours),
        estimatedMonthlyHoursSaved: Math.round(estimatedMonthlyHoursSaved),
        estimatedAnnualHoursSaved: Math.round(estimatedAnnualHoursSaved),
        estimatedFteCapacityFreed: Number(estimatedFteCapacityFreed.toFixed(1)),
        estimatedMonthlySavingsUsd: Math.round(estimatedMonthlySavingsUsd),
        estimatedAnnualSavingsUsd,
      },
      assumptions: [
        `Assumed automation potential: ${Math.round(automationRate * 100)}% (preliminary estimate, not a guarantee).`,
        `Assumed blended labor cost: $${Math.round(hourlyCostUsd)}/hour (adjustable in the calculator).`,
        'FTE capacity assumes 160 working hours per employee per month.',
        'Actual savings depend on data quality, ERP integration complexity, and human approval rules.',
      ],
      recommendedSolutions: SOLUTIONS_BY_PROCESS[processType],
      generatedAt: new Date().toISOString(),
    };
  }

  /**
   * Detect if a conversation contains enough numeric workflow metrics
   * (monthly volume + minutes/item) to trigger an automatic diagnostic report.
   */
  extractMetricsFromTranscript(texts: string[]): DiagnosticInput | null {
    const combined = texts.join(' \n ');
    const lower = combined.toLowerCase();

    let processType: DiagnosticProcessType = 'general';
    if (/purchase\s*order|\bpos?\b/i.test(lower)) processType = 'purchase_orders';
    else if (/invoice|three[- ]way|matching/i.test(lower)) processType = 'invoices';
    else if (/rfq|quote|quotation|bid/i.test(lower)) processType = 'rfq_quotes';
    else if (/inventor|warehouse|stock/i.test(lower)) processType = 'inventory';
    else if (/supplier|vendor|follow[- ]up|email/i.test(lower)) processType = 'supplier_followups';

    // Match monthly volume like "5,000 purchase orders", "5000 invoices", "1,200 RFQs"
    const volMatch = combined.match(
      /(\d{1,3}(?:,\d{3})+|\d{2,7})\s*(?:purchase\s*orders?|pos?|invoices?|rfqs?|quotes?|orders?|shipments?|emails?|records?)/i,
    );
    const minMatch = combined.match(/(\d+(?:\.\d+)?)\s*(?:min|mins|minute|minutes)/i);
    const teamMatch = combined.match(/(\d{1,4})\s*(?:employees?|people|staff|team\s*members?|analysts?|buyers?|folks)/i);

    if (!volMatch || !minMatch) return null;

    const monthlyVolume = parseInt(volMatch[1].replace(/,/g, ''), 10);
    const minutesPerItem = parseFloat(minMatch[1]);
    const teamSize = teamMatch ? parseInt(teamMatch[1], 10) : 1;

    if (!monthlyVolume || !minutesPerItem) return null;
    return {
      processType,
      monthlyVolume,
      minutesPerItem,
      teamSize,
      automationRate: 0.7,
      hourlyCostUsd: 35,
    };
  }
}

function estimatedAnnualSavingsUsdRound(val: number): number {
  return Math.round(val);
}

