export interface Citation {
  index: number;
  title: string;
  heading: string | null;
  sourceUrl: string;
  localUrl: string;
  score: number;
  snippet: string;
}

export interface ExtractedRequirements {
  company_name: string | null;
  customer_name: string | null;
  email: string | null;
  industry: string | null;
  business_problem: string | null;
  current_system: string | null;
  required_features: string[];
  integrations: string[];
  budget: string | null;
  timeline: string | null;
  ai_summary: string | null;
  ready_for_summary: boolean;
}

export interface RagTraceTelemetry {
  query: string;
  rewrittenQuery?: string;
  intent: string;
  searchMode: 'hybrid-rrf' | 'vector-only' | 'keyword-only' | 'skipped';
  embeddingModel: string;
  embeddingDimensions: number | null;
  chunkSizeTokens?: number;
  chunkOverlapTokens?: number;
  mmrApplied?: boolean;
  caseStudyBoostApplied?: boolean;
  totalRetrievedChunks: number;
  vectorCandidateCount: number;
  keywordCandidateCount: number;
  selectedChunks: Array<{
    id: string;
    title: string;
    heading: string | null;
    sourceUrl: string;
    localUrl: string;
    similarityScore: number;
    vectorScore: number | null;
    keywordScore: number | null;
    rrfScore: number;
    mmrScore?: number | null;
    documentType?: string;
    preview: string;
  }>;
  temperature: number;
  modelName: string;
  inputTokens: number | null;
  outputTokens: number | null;
  retrievalLatencyMs: number;
  generationLatencyMs: number;
  totalResponseTimeMs: number;
  groundingDecision: string;
  fallbackReason?: string | null;
  pageUrl?: string | null;
  visibleSection?: string | null;
  exactKeywordMatches?: number;
  contextSentPreview?: string | null;
  toolStatus: string;
  leadCreationStatus?: string;
  pipelineStages: {
    question: boolean;
    embedding: boolean;
    retrieval: boolean;
    ranking: boolean;
    context: boolean;
    generation: boolean;
  };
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

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: Citation[];
  telemetry?: RagTraceTelemetry;
  requirements?: ExtractedRequirements | null;
  diagnosticReport?: DiagnosticReport | null;
  suggestedFollowUps?: string[];
  requiresCredentials?: boolean;
  error?: boolean;
  feedback?: 'up' | 'down' | null;
  timestamp: number;
}

export interface HealthStatus {
  status: string;
  isDev: boolean;
  geminiConfigured: boolean;
  geminiModel: string;
  embeddingModel: string;
  storageMode: string;
  knowledgeBase?: {
    documents: number;
    chunks: number;
    embeddedChunks: number;
  };
}

