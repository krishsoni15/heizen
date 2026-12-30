import { Injectable } from '@nestjs/common';
import crypto from 'crypto';
import { DatabaseService, LeadRecord } from '../database/database.service';
import { sanitizeText, validateEmail } from '../common/validation';

export interface CreateLeadInput {
  company_name?: string | null;
  customer_name?: string | null;
  email?: string | null;
  industry?: string | null;
  requirement?: string | null;
  current_system?: string | null;
  budget?: string | null;
  timeline?: string | null;
  ai_summary?: string | null;
  suggested_features?: string[];
  integrations?: string[];
  consent: boolean;
}

const RELEVANT_KEYWORDS = [
  'procurement', 'supply chain', 'inventory', 'vendor', 'supplier', 'erp',
  'rfq', 'po', 'purchase order', 'warehouse', 'forecast', 'automation',
  'invoice', 'contract', 'spend', 'ai', 'agent', 'workflow', 'cost',
];

/**
 * Deterministic lead scoring (0–100) based on requirement completeness
 * and relevance to Heizen's procurement & supply chain AI services.
 */
export function calculateLeadScore(lead: {
  company_name?: string | null;
  customer_name?: string | null;
  email?: string | null;
  industry?: string | null;
  requirement?: string | null;
  current_system?: string | null;
  budget?: string | null;
  timeline?: string | null;
  suggested_features?: string[];
  integrations?: string[];
}): number {
  let score = 0;

  // Completeness (up to 65 pts)
  if (lead.requirement && lead.requirement.trim().length > 10) score += 18;
  if (lead.industry) score += 10;
  if (lead.current_system) score += 10;
  if (lead.email) score += 10;
  if (lead.company_name) score += 5;
  if (lead.customer_name) score += 4;
  if (lead.budget) score += 4;
  if (lead.timeline) score += 4;

  // Feature / integration specificity (up to 15 pts)
  if (Array.isArray(lead.suggested_features) && lead.suggested_features.length > 0) {
    score += Math.min(10, lead.suggested_features.length * 3);
  }
  if (Array.isArray(lead.integrations) && lead.integrations.length > 0) {
    score += Math.min(5, lead.integrations.length * 2);
  }

  // Domain relevance (up to 20 pts)
  const combinedText = [
    lead.requirement || '',
    lead.industry || '',
    lead.current_system || '',
    ...(lead.suggested_features || []),
  ]
    .join(' ')
    .toLowerCase();

  let hits = 0;
  for (const kw of RELEVANT_KEYWORDS) {
    if (combinedText.includes(kw)) hits++;
  }
  score += Math.min(20, hits * 4);

  return Math.min(100, Math.round(score));
}

@Injectable()
export class LeadsService {
  constructor(private readonly db: DatabaseService) {}

  async createDemoLead(input: CreateLeadInput): Promise<LeadRecord> {
    if (!input.consent) {
      throw new Error('Explicit user consent is required to save a demonstration lead.');
    }
    if (input.email && !validateEmail(input.email)) {
      throw new Error('Please provide a valid email address.');
    }

    const sanitized = {
      company_name: sanitizeText(input.company_name, 160) || null,
      customer_name: sanitizeText(input.customer_name, 160) || null,
      email: sanitizeText(input.email, 200) || null,
      industry: sanitizeText(input.industry, 120) || null,
      requirement: sanitizeText(input.requirement, 1500) || null,
      current_system: sanitizeText(input.current_system, 300) || null,
      budget: sanitizeText(input.budget, 120) || null,
      timeline: sanitizeText(input.timeline, 120) || null,
      ai_summary: sanitizeText(input.ai_summary, 1500) || null,
      suggested_features: Array.isArray(input.suggested_features)
        ? input.suggested_features.map((f) => sanitizeText(f, 120)).filter(Boolean).slice(0, 12)
        : [],
      integrations: Array.isArray(input.integrations)
        ? input.integrations.map((i) => sanitizeText(i, 120)).filter(Boolean).slice(0, 12)
        : [],
    };

    if (!sanitized.requirement && !sanitized.email && !sanitized.company_name) {
      throw new Error('Please share at least a requirement, company name, or email.');
    }

    // Duplicate submission prevention (same normalized email + requirement or identical company + requirement)
    const existingLeads = await this.db.listLeads();
    const normEmail = (sanitized.email || '').toLowerCase();
    const normReq = (sanitized.requirement || '').toLowerCase().trim();
    const normCompany = (sanitized.company_name || '').toLowerCase().trim();

    const duplicate = existingLeads.find((l) => {
      const sameEmail = normEmail && (l.email || '').toLowerCase() === normEmail;
      const sameReq = normReq && (l.requirement || '').toLowerCase().trim() === normReq;
      const sameCompany = normCompany && (l.company_name || '').toLowerCase().trim() === normCompany;
      return (sameEmail && sameReq) || (sameCompany && sameReq && !normEmail);
    });

    const makeLeadRef = (id: string) =>
      `HZ-DEMO-${crypto.createHash('sha1').update(id).digest('hex').slice(0, 6).toUpperCase()}`;

    if (duplicate) {
      return Object.assign({}, duplicate, {
        reference_id: makeLeadRef(duplicate.id),
        duplicate: true,
      }) as LeadRecord & {
        reference_id: string;
        duplicate: boolean;
      };
    }

    const lead_score = calculateLeadScore(sanitized);
    const status: LeadRecord['status'] = input.email ? 'consultation_requested' : lead_score >= 60 ? 'qualified' : 'new';

    const saved = await this.db.createLead({
      ...sanitized,
      lead_score,
      status,
      is_demo: true,
    });
    return Object.assign({}, saved, {
      reference_id: makeLeadRef(saved.id),
      duplicate: false,
    }) as LeadRecord & {
      reference_id: string;
      duplicate: boolean;
    };
  }

  async listLeads(): Promise<{
    leads: LeadRecord[];
    summary: {
      totalLeads: number;
      highPriorityLeads: number;
      consultationRequests: number;
      topServices: Array<{ name: string; count: number }>;
    };
  }> {
    const leads = await this.db.listLeads();
    const highPriorityLeads = leads.filter((l) => l.lead_score >= 70).length;
    const consultationRequests = leads.filter((l) => l.status === 'consultation_requested').length;

    const serviceCounts = new Map<string, number>();
    for (const lead of leads) {
      for (const feat of lead.suggested_features || []) {
        const key = feat.trim();
        if (!key) continue;
        serviceCounts.set(key, (serviceCounts.get(key) || 0) + 1);
      }
    }
    const topServices = Array.from(serviceCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      leads,
      summary: {
        totalLeads: leads.length,
        highPriorityLeads,
        consultationRequests,
        topServices,
      },
    };
  }

  async getLeadById(id: string): Promise<LeadRecord | null> {
    return this.db.getLeadById(sanitizeText(id, 100));
  }
}

