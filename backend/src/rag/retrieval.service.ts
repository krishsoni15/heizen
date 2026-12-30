import { Injectable } from '@nestjs/common';
import { APP_CONFIG } from '../common/config';
import {
  cosineSimilarity,
  DatabaseService,
  KeywordSearchMatch,
  VectorSearchMatch,
} from '../database/database.service';
import { EmbeddingService } from './embedding.service';

export interface RetrievedChunk {
  id: string;
  documentId: string;
  title: string;
  heading: string | null;
  sourceUrl: string;
  localUrl: string;
  content: string;
  similarityScore: number;
  vectorScore: number | null;
  keywordScore: number | null;
  rrfScore: number;
  mmrScore: number | null;
  category: string;
  documentType: string;
  embedding?: number[] | null;
}

export interface RetrievalOutput {
  chunks: RetrievedChunk[];
  totalCandidates: number;
  vectorCandidateCount: number;
  keywordCandidateCount: number;
  searchMode: 'hybrid-rrf' | 'vector-only' | 'keyword-only';
  retrievalLatencyMs: number;
  embeddingModel: string;
  embeddingDimensions: number | null;
  rrfK: number;
  mmrApplied: boolean;
  caseStudyBoostApplied: boolean;
}

/**
 * Custom Hybrid Retrieval Service:
 * - Vector similarity search (top 10) via cosine similarity
 * - Keyword retrieval (top 10) via PostgreSQL FTS or local term-overlap scoring
 * - Reciprocal Rank Fusion (RRF, k=60) ONLY when both methods return results
 * - Case-study document boost for case study / client example queries
 * - Maximal Marginal Relevance (MMR, lambda=0.72) for relevant + diverse chunks
 */
@Injectable()
export class RetrievalService {
  constructor(
    private readonly db: DatabaseService,
    private readonly embeddings: EmbeddingService,
  ) {}

  private isCaseStudyQuery(query: string): boolean {
    return /(case\s*stud|itc|superfine|client\s*example|real\s*result|success\s*stor|proof|customer\s*stor|transformation\s*example)/i.test(
      query,
    );
  }

  /** Lexical Jaccard overlap fallback when embeddings aren't present on a chunk */
  private lexicalSimilarity(a: string, b: string): number {
    const tokensA = new Set(a.toLowerCase().split(/\W+/).filter((t) => t.length > 2));
    const tokensB = new Set(b.toLowerCase().split(/\W+/).filter((t) => t.length > 2));
    if (tokensA.size === 0 || tokensB.size === 0) return 0;
    let inter = 0;
    for (const t of tokensA) if (tokensB.has(t)) inter++;
    return inter / (tokensA.size + tokensB.size - inter);
  }

  /**
   * Maximal Marginal Relevance (MMR):
   * balances relevance (rrfScore) against redundancy with already-selected chunks.
   */
  private selectWithMMR(candidates: RetrievedChunk[], topK: number, lambda = 0.72): RetrievedChunk[] {
    if (candidates.length <= topK) {
      return candidates.map((c) => ({ ...c, mmrScore: Number(c.rrfScore.toFixed(5)) }));
    }

    const maxRel = Math.max(...candidates.map((c) => c.rrfScore), 1e-6);
    const remaining = [...candidates];
    const selected: RetrievedChunk[] = [];

    while (selected.length < topK && remaining.length > 0) {
      let bestIdx = 0;
      let bestScore = -Infinity;

      for (let i = 0; i < remaining.length; i++) {
        const cand = remaining[i];
        const normRel = cand.rrfScore / maxRel;

        let maxSimToSelected = 0;
        for (const sel of selected) {
          let sim = 0;
          if (cand.sourceUrl === sel.sourceUrl) {
            sim += 0.25; // slight diversity penalty for same page URL
          }
          if (
            Array.isArray(cand.embedding) &&
            Array.isArray(sel.embedding) &&
            cand.embedding.length === sel.embedding.length
          ) {
            sim = Math.max(sim, cosineSimilarity(cand.embedding, sel.embedding));
          } else {
            sim = Math.max(sim, this.lexicalSimilarity(cand.content, sel.content));
          }
          if (sim > maxSimToSelected) maxSimToSelected = sim;
        }

        const mmr = lambda * normRel - (1 - lambda) * maxSimToSelected;
        if (mmr > bestScore) {
          bestScore = mmr;
          bestIdx = i;
        }
      }

      const [picked] = remaining.splice(bestIdx, 1);
      selected.push({
        ...picked,
        mmrScore: Number(bestScore.toFixed(5)),
      });
    }

    return selected;
  }

  async retrieve(query: string): Promise<RetrievalOutput> {
    const start = Date.now();
    const {
      vectorCandidates,
      keywordCandidates,
      finalTopChunks,
      rrfK,
      vectorSimilarityThreshold,
      keywordScoreThreshold,
    } = APP_CONFIG.rag;

    const kbStats = this.db.getKnowledgeStats();
    const canVectorSearch = this.embeddings.isConfigured() && kbStats.embeddedChunks !== 0;

    let vectorMatches: VectorSearchMatch[] = [];
    let keywordMatches: KeywordSearchMatch[] = [];
    let usedDimensions: number | null = null;

    if (canVectorSearch) {
      try {
        const queryVec = await this.embeddings.embedQuery(query);
        usedDimensions = queryVec.length;
        vectorMatches = await this.db.searchByVector(queryVec, vectorCandidates, vectorSimilarityThreshold);
      } catch {
        vectorMatches = [];
      }
    }

    keywordMatches = (await this.db.searchByKeyword(query, keywordCandidates)).filter(
      (m) => m.rank_score >= keywordScoreThreshold,
    );

    // Combine rankings using Reciprocal Rank Fusion (RRF with k=60)
    const fusedMap = new Map<string, RetrievedChunk>();
    const boostCaseStudies = this.isCaseStudyQuery(query);

    const register = (
      m: VectorSearchMatch | KeywordSearchMatch,
      rank: number,
      source: 'vector' | 'keyword',
    ) => {
      const rrfPart = 1 / (rrfK + rank);
      const localUrl = typeof m.metadata?.localUrl === 'string' ? m.metadata.localUrl : '/';
      const category = typeof m.metadata?.category === 'string' ? m.metadata.category : 'page';
      const documentType =
        typeof m.metadata?.documentType === 'string' ? m.metadata.documentType : category;

      const existing = fusedMap.get(m.id);
      if (existing) {
        if (source === 'vector') {
          existing.vectorScore = Number((m as VectorSearchMatch).similarity.toFixed(4));
          existing.similarityScore = Number(
            Math.max(existing.similarityScore, (m as VectorSearchMatch).similarity).toFixed(4),
          );
        } else {
          existing.keywordScore = Number((m as KeywordSearchMatch).rank_score.toFixed(4));
          existing.similarityScore = Number(
            Math.max(existing.similarityScore, (m as KeywordSearchMatch).rank_score).toFixed(4),
          );
        }
        existing.rrfScore += rrfPart;
      } else {
        const score =
          source === 'vector'
            ? (m as VectorSearchMatch).similarity
            : (m as KeywordSearchMatch).rank_score;
        fusedMap.set(m.id, {
          id: m.id,
          documentId: m.document_id,
          title: m.title || 'Heizen Website',
          heading: m.heading,
          sourceUrl: m.source_url || 'https://www.heizen.work/',
          localUrl,
          content: m.content,
          similarityScore: Number(score.toFixed(4)),
          vectorScore: source === 'vector' ? Number(score.toFixed(4)) : null,
          keywordScore: source === 'keyword' ? Number(score.toFixed(4)) : null,
          rrfScore: rrfPart,
          mmrScore: null,
          category,
          documentType,
          embedding: m.embedding || null,
        });
      }
    };

    vectorMatches.forEach((m, index) => register(m, index + 1, 'vector'));
    keywordMatches.forEach((m, index) => register(m, index + 1, 'keyword'));

    // Prioritize case study documents when user asks for case studies / client examples
    const rankedCandidates = Array.from(fusedMap.values()).map((c) => {
      const caseBoost = boostCaseStudies && c.category === 'case-study' ? 0.015 : 0;
      return {
        ...c,
        rrfScore: Number((c.rrfScore + caseBoost).toFixed(5)),
      };
    });
    rankedCandidates.sort((a, b) => b.rrfScore - a.rrfScore);

    // Apply MMR for diverse, non-redundant top chunks
    const diverseSelected = this.selectWithMMR(rankedCandidates, finalTopChunks, 0.72).map((c) => {
      // Strip raw embedding vector before returning to chat/inspector payloads
      const { embedding: _drop, ...clean } = c;
      return clean;
    });

    const searchMode: RetrievalOutput['searchMode'] =
      vectorMatches.length > 0 && keywordMatches.length > 0
        ? 'hybrid-rrf'
        : vectorMatches.length > 0
          ? 'vector-only'
          : 'keyword-only';

    return {
      chunks: diverseSelected,
      totalCandidates: fusedMap.size,
      vectorCandidateCount: vectorMatches.length,
      keywordCandidateCount: keywordMatches.length,
      searchMode,
      retrievalLatencyMs: Date.now() - start,
      embeddingModel: this.embeddings.isConfigured()
        ? this.embeddings.getModelName()
        : 'not-configured (keyword-only)',
      embeddingDimensions: usedDimensions,
      rrfK,
      mmrApplied: rankedCandidates.length > finalTopChunks,
      caseStudyBoostApplied: boostCaseStudies,
    };
  }
}
