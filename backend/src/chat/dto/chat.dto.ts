export interface ChatHistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ConversationState {
  industry: string | null;
  companyName: string | null;
  location: string | null;
  employeeCount: number | null;
  warehouseCount: number | null;
  monthlyPurchaseOrders: number | null;
  currentSystem: string | null;
  businessProblems: string[];
  requiredFeatures: string[];
  integrations: string[];
  budget: string | null;
  timeline: string | null;
  customerName: string | null;
  email: string | null;
}

export interface PageContextDto {
  url?: string;
  title?: string;
  sectionId?: string;
  sectionHeading?: string;
}

export interface ChatRequestDto {
  message: string;
  sessionId?: string;
  history?: ChatHistoryMessage[];
  conversationState?: Partial<ConversationState>;
  pageContext?: PageContextDto;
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
  rewrittenQuery: string;
  intent: string;
  searchMode: 'hybrid-rrf' | 'vector-only' | 'keyword-only' | 'skipped';
  embeddingModel: string;
  embeddingDimensions: number | null;
  chunkSizeTokens: number;
  chunkOverlapTokens: number;
  mmrApplied: boolean;
  caseStudyBoostApplied: boolean;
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
  groundingDecision: 'grounded' | 'insufficient_evidence' | 'skipped_greeting' | 'blocked_injection' | 'blocked_out_of_scope' | 'missing_gemini_key';
  fallbackReason?: string | null;
  pageUrl?: string | null;
  visibleSection?: string | null;
  exactKeywordMatches?: number;
  contextSentPreview?: string | null;
  toolStatus: string;
  leadCreationStatus: string;
  pipelineStages: {
    question: boolean;
    embedding: boolean;
    retrieval: boolean;
    ranking: boolean;
    context: boolean;
    generation: boolean;
  };
}

