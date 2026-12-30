import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { APP_CONFIG, hasSupabaseCredentials } from '../common/config';

export interface StoredDocument {
  id: string;
  title: string;
  source_url: string;
  content_hash: string;
  created_at: string;
}

export interface StoredChunk {
  id: string;
  document_id: string;
  content: string;
  heading: string | null;
  embedding: number[] | null;
  metadata: Record<string, unknown>;
  title?: string;
  source_url?: string;
}

export interface VectorSearchMatch extends StoredChunk {
  similarity: number;
}

export interface KeywordSearchMatch extends StoredChunk {
  rank_score: number;
}

export interface LeadRecord {
  id: string;
  company_name: string | null;
  customer_name: string | null;
  email: string | null;
  industry: string | null;
  requirement: string | null;
  current_system: string | null;
  budget: string | null;
  timeline: string | null;
  ai_summary: string | null;
  suggested_features: string[];
  integrations: string[];
  lead_score: number;
  status: 'new' | 'qualified' | 'consultation_requested' | 'archived';
  is_demo: boolean;
  created_at: string;
}

interface LocalKnowledgeStore {
  documents: StoredDocument[];
  chunks: StoredChunk[];
  embeddingModel: string | null;
  embeddingDimensions: number | null;
  updatedAt: string;
}

/** Cosine similarity between two equal-length embedding vectors */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

/**
 * Replaceable Database Adapter:
 * - Uses Supabase PostgreSQL + pgvector when SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY are set.
 * - Falls back seamlessly to a local JSON embedding store with real cosine similarity & keyword search.
 */
@Injectable()
export class DatabaseService implements OnModuleInit {
  private readonly logger = new Logger(DatabaseService.name);
  private supabase: SupabaseClient | null = null;
  private mode: 'supabase' | 'local-json' = 'local-json';

  private knowledgePath = path.join(APP_CONFIG.localDataDir, 'knowledge_store.json');
  private leadsPath = path.join(APP_CONFIG.localDataDir, 'leads_store.json');

  private localKnowledge: LocalKnowledgeStore = {
    documents: [],
    chunks: [],
    embeddingModel: null,
    embeddingDimensions: null,
    updatedAt: new Date().toISOString(),
  };
  private localLeads: LeadRecord[] = [];

  onModuleInit(): void {
    try {
      fs.mkdirSync(APP_CONFIG.localDataDir, { recursive: true });
    } catch {
      // Read-only serverless filesystem (e.g. Vercel /var/task)
    }

    if (hasSupabaseCredentials()) {
      this.supabase = createClient(APP_CONFIG.supabaseUrl, APP_CONFIG.supabaseServiceRoleKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      this.mode = 'supabase';
      this.logger.log('Database adapter initialized: Supabase PostgreSQL + pgvector');
    } else {
      this.mode = 'local-json';
      this.loadLocalStores();
      this.logger.warn(
        `Supabase credentials not configured — using local JSON store (${this.localKnowledge.documents.length} docs, ${this.localKnowledge.chunks.length} chunks, ${this.localLeads.length} leads)`,
      );
    }
  }

  getMode(): 'supabase' | 'local-json' {
    return this.mode;
  }

  getKnowledgeStats(): {
    documents: number;
    chunks: number;
    embeddedChunks: number;
    embeddingModel: string | null;
    embeddingDimensions: number | null;
    storageMode: 'supabase' | 'local-json';
  } {
    if (this.mode === 'local-json') {
      const embeddedChunks = this.localKnowledge.chunks.filter((c) => Array.isArray(c.embedding) && c.embedding.length > 0).length;
      return {
        documents: this.localKnowledge.documents.length,
        chunks: this.localKnowledge.chunks.length,
        embeddedChunks,
        embeddingModel: this.localKnowledge.embeddingModel,
        embeddingDimensions: this.localKnowledge.embeddingDimensions,
        storageMode: 'local-json',
      };
    }
    return {
      documents: -1,
      chunks: -1,
      embeddedChunks: -1,
      embeddingModel: APP_CONFIG.geminiEmbeddingModel,
      embeddingDimensions: APP_CONFIG.embeddingDimensions,
      storageMode: 'supabase',
    };
  }

  private resolveKnowledgePath(): string {
    const candidates = [
      this.knowledgePath,
      path.join(process.cwd(), 'data', 'knowledge_store.json'),
      path.join(process.cwd(), 'backend', 'data', 'knowledge_store.json'),
      path.join(__dirname, '..', '..', 'data', 'knowledge_store.json'),
      path.join('/var/task', 'data', 'knowledge_store.json'),
      path.join('/var/task', 'backend', 'data', 'knowledge_store.json'),
    ];
    return candidates.find((p) => fs.existsSync(p)) || this.knowledgePath;
  }

  private loadLocalStores(): void {
    try {
      const kp = this.resolveKnowledgePath();
      if (fs.existsSync(kp)) {
        const raw = fs.readFileSync(kp, 'utf8');
        const parsed = JSON.parse(raw) as LocalKnowledgeStore;
        this.localKnowledge = {
          documents: Array.isArray(parsed.documents) ? parsed.documents : [],
          chunks: Array.isArray(parsed.chunks) ? parsed.chunks : [],
          embeddingModel: parsed.embeddingModel || null,
          embeddingDimensions: parsed.embeddingDimensions || null,
          updatedAt: parsed.updatedAt || new Date().toISOString(),
        };
      }
    } catch (err) {
      this.logger.warn(`Failed to load local knowledge store: ${(err as Error).message}`);
    }

    try {
      if (fs.existsSync(this.leadsPath)) {
        const raw = fs.readFileSync(this.leadsPath, 'utf8');
        const parsed = JSON.parse(raw);
        this.localLeads = Array.isArray(parsed) ? parsed : [];
      }
    } catch (err) {
      this.logger.warn(`Failed to load local leads store: ${(err as Error).message}`);
    }
  }

  private saveLocalKnowledge(): void {
    try {
      fs.mkdirSync(APP_CONFIG.localDataDir, { recursive: true });
      this.localKnowledge.updatedAt = new Date().toISOString();
      fs.writeFileSync(this.knowledgePath, JSON.stringify(this.localKnowledge, null, 2));
    } catch {
      // Read-only filesystem in serverless mode; keep in memory
    }
  }

  private saveLocalLeads(): void {
    try {
      const writableDir = process.env.VERCEL ? '/tmp/heizen-data' : APP_CONFIG.localDataDir;
      fs.mkdirSync(writableDir, { recursive: true });
      const target = process.env.VERCEL ? path.join(writableDir, 'leads_store.json') : this.leadsPath;
      fs.writeFileSync(target, JSON.stringify(this.localLeads, null, 2));
    } catch {
      // Read-only filesystem fallback; keep in memory for active instance
    }
  }

  async findDocumentBySourceUrl(sourceUrl: string): Promise<StoredDocument | null> {
    if (this.mode === 'supabase' && this.supabase) {
      const { data, error } = await this.supabase
        .from('documents')
        .select('*')
        .eq('source_url', sourceUrl)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data as StoredDocument | null;
    }
    return this.localKnowledge.documents.find((d) => d.source_url === sourceUrl) || null;
  }

  async upsertDocumentWithChunks(
    doc: Omit<StoredDocument, 'id' | 'created_at'>,
    chunks: Array<{ content: string; heading: string | null; embedding: number[] | null; metadata: Record<string, unknown> }>,
    embeddingMeta?: { model: string | null; dimensions: number | null },
  ): Promise<{ documentId: string; chunksInserted: number }> {
    if (this.mode === 'supabase' && this.supabase) {
      const { data: upsertedDoc, error: docErr } = await this.supabase
        .from('documents')
        .upsert(
          {
            title: doc.title,
            source_url: doc.source_url,
            content_hash: doc.content_hash,
          },
          { onConflict: 'source_url' },
        )
        .select()
        .single();
      if (docErr || !upsertedDoc) {
        throw new Error(docErr?.message || 'Failed to upsert document');
      }

      // Replace existing chunks for this document cleanly to prevent duplicates
      await this.supabase.from('document_chunks').delete().eq('document_id', upsertedDoc.id);

      const rows = chunks.map((c) => ({
        document_id: upsertedDoc.id,
        content: c.content,
        heading: c.heading,
        embedding: c.embedding,
        metadata: c.metadata,
      }));
      if (rows.length > 0) {
        const { error: chunkErr } = await this.supabase.from('document_chunks').insert(rows);
        if (chunkErr) throw new Error(chunkErr.message);
      }

      return { documentId: upsertedDoc.id, chunksInserted: rows.length };
    }

    // Local JSON store mode
    let existing = this.localKnowledge.documents.find((d) => d.source_url === doc.source_url);
    if (!existing) {
      existing = {
        id: crypto.randomUUID(),
        title: doc.title,
        source_url: doc.source_url,
        content_hash: doc.content_hash,
        created_at: new Date().toISOString(),
      };
      this.localKnowledge.documents.push(existing);
    } else {
      existing.title = doc.title;
      existing.content_hash = doc.content_hash;
      // Remove previous chunks to prevent duplication
      this.localKnowledge.chunks = this.localKnowledge.chunks.filter((c) => c.document_id !== existing!.id);
    }

    for (const c of chunks) {
      this.localKnowledge.chunks.push({
        id: crypto.randomUUID(),
        document_id: existing.id,
        content: c.content,
        heading: c.heading,
        embedding: c.embedding,
        metadata: c.metadata,
        title: existing.title,
        source_url: existing.source_url,
      });
    }

    if (embeddingMeta?.model) this.localKnowledge.embeddingModel = embeddingMeta.model;
    if (embeddingMeta?.dimensions) this.localKnowledge.embeddingDimensions = embeddingMeta.dimensions;

    this.saveLocalKnowledge();
    return { documentId: existing.id, chunksInserted: chunks.length };
  }

  /** Vector similarity search using cosine similarity */
  async searchByVector(
    queryEmbedding: number[],
    matchCount: number,
    threshold: number,
  ): Promise<VectorSearchMatch[]> {
    if (this.mode === 'supabase' && this.supabase) {
      const { data, error } = await this.supabase.rpc('match_document_chunks', {
        query_embedding: queryEmbedding,
        match_count: matchCount,
        similarity_threshold: threshold,
      });
      if (error) throw new Error(`Vector RPC error: ${error.message}`);
      return (data || []) as VectorSearchMatch[];
    }

    const docMap = new Map(this.localKnowledge.documents.map((d) => [d.id, d]));
    const scored: VectorSearchMatch[] = [];
    for (const chunk of this.localKnowledge.chunks) {
      if (!Array.isArray(chunk.embedding) || chunk.embedding.length !== queryEmbedding.length) continue;
      const similarity = cosineSimilarity(queryEmbedding, chunk.embedding);
      if (similarity >= threshold) {
        const doc = docMap.get(chunk.document_id);
        scored.push({
          ...chunk,
          title: chunk.title || doc?.title || 'Untitled',
          source_url: chunk.source_url || doc?.source_url || '/',
          similarity,
        });
      }
    }
    scored.sort((a, b) => b.similarity - a.similarity);
    return scored.slice(0, matchCount);
  }

  /** Keyword retrieval using PostgreSQL FTS (Supabase) or TF/term-overlap scoring (local JSON) */
  async searchByKeyword(query: string, matchCount: number): Promise<KeywordSearchMatch[]> {
    if (this.mode === 'supabase' && this.supabase) {
      const { data, error } = await this.supabase.rpc('keyword_search_chunks', {
        query_text: query,
        match_count: matchCount,
      });
      if (error) throw new Error(`Keyword RPC error: ${error.message}`);
      return (data || []) as KeywordSearchMatch[];
    }

    const stopWords = new Set([
      'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
      'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'as', 'and',
      'or', 'but', 'if', 'about', 'what', 'how', 'why', 'when', 'where', 'who',
      'does', 'do', 'did', 'can', 'could', 'would', 'should', 'will', 'my', 'your',
      'me', 'you', 'we', 'they', 'it', 'this', 'that', 'these', 'those', 'have', 'has',
      'tell', 'please', 'hi', 'hello', 'hey',
    ]);

    const terms = query
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 2 && !stopWords.has(t));

    // Preserve multi-char exact phrases/acronyms (e.g. "soc 2", "iso 27001")
    const normalizedQuery = query.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').replace(/\s+/g, ' ').trim();

    if (terms.length === 0) return [];

    const docMap = new Map(this.localKnowledge.documents.map((d) => [d.id, d]));
    const scored: KeywordSearchMatch[] = [];

    for (const chunk of this.localKnowledge.chunks) {
      const doc = docMap.get(chunk.document_id);
      const headingText = (chunk.heading || '').toLowerCase();
      const titleText = (chunk.title || doc?.title || '').toLowerCase();
      const bodyText = chunk.content.toLowerCase();

      let score = 0;
      let matchedTerms = 0;

      for (const term of terms) {
        let termScore = 0;
        const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const wordRegex = new RegExp(`\\b${escaped}\\b`, 'g');
        const titleHits = (titleText.match(wordRegex) || []).length;
        const headingHits = (headingText.match(wordRegex) || []).length;
        const bodyHits = (bodyText.match(wordRegex) || []).length;

        if (titleHits > 0) termScore += 3.5;
        if (headingHits > 0) termScore += 3.0;
        if (bodyHits > 0) {
          termScore += Math.min(3.5, 1.4 + bodyHits * 0.45);
        }
        if (termScore > 0) {
          matchedTerms++;
          score += termScore;
        }
      }

      // Bonus for exact multi-word phrase match (e.g. "soc 2 type ii", "iso 27001", "three-way matching")
      if (normalizedQuery.length >= 5 && terms.length >= 2 && terms.length <= 5) {
        if (bodyText.includes(normalizedQuery) || headingText.includes(normalizedQuery)) {
          score += 2.5;
        }
      }

      if (matchedTerms > 0) {
        const coverageBoost = matchedTerms / terms.length;
        const normalized = Math.min(0.99, (score / (terms.length * 4.2)) * 0.6 + coverageBoost * 0.4);
        scored.push({
          ...chunk,
          title: chunk.title || doc?.title || 'Untitled',
          source_url: chunk.source_url || doc?.source_url || '/',
          rank_score: normalized,
        });
      }
    }

    scored.sort((a, b) => b.rank_score - a.rank_score);
    return scored.slice(0, matchCount);
  }

  async createLead(lead: Omit<LeadRecord, 'id' | 'created_at'>): Promise<LeadRecord> {
    if (this.mode === 'supabase' && this.supabase) {
      const { data, error } = await this.supabase
        .from('leads')
        .insert({
          company_name: lead.company_name,
          customer_name: lead.customer_name,
          email: lead.email,
          industry: lead.industry,
          requirement: lead.requirement,
          current_system: lead.current_system,
          budget: lead.budget,
          timeline: lead.timeline,
          ai_summary: lead.ai_summary,
          suggested_features: lead.suggested_features,
          integrations: lead.integrations,
          lead_score: lead.lead_score,
          status: lead.status,
          is_demo: true,
        })
        .select()
        .single();
      if (error || !data) throw new Error(error?.message || 'Failed to save lead');
      return data as LeadRecord;
    }

    const record: LeadRecord = {
      ...lead,
      id: crypto.randomUUID(),
      is_demo: true,
      created_at: new Date().toISOString(),
    };
    this.localLeads.unshift(record);
    this.saveLocalLeads();
    return record;
  }

  async listLeads(): Promise<LeadRecord[]> {
    if (this.mode === 'supabase' && this.supabase) {
      const { data, error } = await this.supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data || []) as LeadRecord[];
    }
    return [...this.localLeads].sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  async getLeadById(id: string): Promise<LeadRecord | null> {
    if (this.mode === 'supabase' && this.supabase) {
      const { data, error } = await this.supabase
        .from('leads')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data as LeadRecord | null;
    }
    return this.localLeads.find((l) => l.id === id) || null;
  }
}

