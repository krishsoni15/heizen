import path from 'path';
import dotenv from 'dotenv';

const BACKEND_ROOT = path.resolve(__dirname, '..', '..');

// Load .env from backend/ or parent workspace if present
dotenv.config({ path: path.join(BACKEND_ROOT, '.env') });
dotenv.config({ path: path.join(BACKEND_ROOT, '..', '.env') });

export const APP_CONFIG = {
  port: parseInt(process.env.PORT || '3001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  isDev: (process.env.NODE_ENV || 'development') !== 'production',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:8080',

  // Paths (anchored to backend root so startup works from any cwd)
  websiteDir: path.resolve(BACKEND_ROOT, process.env.WEBSITE_DIR || '..'),
  localDataDir: path.resolve(BACKEND_ROOT, process.env.LOCAL_DATA_DIR || './data'),

  // Google Gemini configuration
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  geminiEmbeddingModel: process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-001',
  embeddingDimensions: 768,

  // Supabase PostgreSQL + pgvector
  supabaseUrl: (process.env.SUPABASE_URL || '').trim(),
  supabaseServiceRoleKey: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),

  // RAG Pipeline hyperparameters (easy to tune)
  rag: {
    targetChunkTokens: 400,
    chunkOverlapTokens: 80,
    vectorCandidates: 10,
    keywordCandidates: 10,
    finalTopChunks: 5,
    rrfK: 60,
    vectorSimilarityThreshold: 0.35,
    keywordScoreThreshold: 0.15,
    minContextChunksForGrounding: 1,
  },

  // LLM generation configuration
  llm: {
    temperature: 0.1,
    maxOutputTokens: 2048, // allows complete multi-question answers, tables, and structured business recommendations
    conversationMemoryLimit: 6, // last 6 messages
  },

  // Security limits
  security: {
    maxMessageLength: 2000,
    maxHistoryMessages: 20,
    rateLimitWindowMs: 60_000,
    rateLimitMaxRequests: 30,
  },
} as const;

export function hasGeminiCredentials(): boolean {
  return APP_CONFIG.geminiApiKey.length > 0;
}

export function hasSupabaseCredentials(): boolean {
  return APP_CONFIG.supabaseUrl.length > 0 && APP_CONFIG.supabaseServiceRoleKey.length > 0;
}
