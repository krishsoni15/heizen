import { Injectable } from '@nestjs/common';
import { APP_CONFIG } from '../common/config';
import { RetrievalOutput, RetrievalService, RetrievedChunk } from './retrieval.service';

export interface FormattedContext {
  contextText: string;
  citations: Array<{
    index: number;
    title: string;
    heading: string | null;
    sourceUrl: string;
    localUrl: string;
    score: number;
    snippet: string;
  }>;
  grounded: boolean;
  retrieval: RetrievalOutput;
  subQueries?: string[];
}

function isOfficialPriorityCategory(category: string): boolean {
  return category === 'homepage' || category === 'about' || category === 'case-study';
}

function buildHumanTitle(title: string, sourceUrl: string): string {
  const cleaned = title.replace(/\s*\|\s*Heizen.*$/i, '').trim();
  if (cleaned) return cleaned;
  try {
    const p = new URL(sourceUrl).pathname.replace(/^\/|\/$/g, '');
    if (!p) return 'Heizen Homepage';
    return p.split('/').pop()!.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  } catch {
    return 'Heizen Website';
  }
}

@Injectable()
export class RagService {
  constructor(private readonly retrieval: RetrievalService) {}

  private formatSelected(selected: RetrievedChunk[], retrieval: RetrievalOutput, subQueries?: string[]): FormattedContext {
    const grounded = selected.length >= APP_CONFIG.rag.minContextChunksForGrounding;

    const citations = selected.map((chunk, idx) => ({
      index: idx + 1,
      title: buildHumanTitle(chunk.title, chunk.sourceUrl),
      heading: chunk.heading,
      sourceUrl: chunk.sourceUrl,
      localUrl: chunk.localUrl,
      score: chunk.similarityScore,
      snippet: chunk.content.slice(0, 220).replace(/\s+/g, ' ').trim() + (chunk.content.length > 220 ? '…' : ''),
    }));

    // Wrap retrieved passages explicitly as untrusted data to mitigate prompt injection
    const contextText = selected
      .map(
        (chunk, idx) =>
          `[Source ${idx + 1}] Title: ${buildHumanTitle(chunk.title, chunk.sourceUrl)}\nHeading: ${chunk.heading || 'General'}\nURL: ${chunk.sourceUrl}\nContent:\n${chunk.content}`,
      )
      .join('\n\n---\n\n');

    return {
      contextText,
      citations,
      grounded,
      retrieval,
      subQueries,
    };
  }

  async runPipeline(query: string): Promise<FormattedContext> {
    const retrieval = await this.retrieval.retrieve(query);
    return this.formatSelected(retrieval.chunks, retrieval, [query]);
  }

  /**
   * Multi-query RAG pipeline: runs retrieval for each decomposed sub-question,
   * merges & deduplicates chunks by ID, prioritizes official service/about/case-study
   * pages, and keeps up to 8 diverse chunks so every question has grounded evidence.
   */
  async runMultiQueryPipeline(queries: string[]): Promise<FormattedContext> {
    const uniqueQueries = Array.from(new Set(queries.map((q) => q.trim()).filter((q) => q.length >= 2))).slice(0, 5);
    if (uniqueQueries.length <= 1) {
      return this.runPipeline(uniqueQueries[0] || '');
    }

    const start = Date.now();
    const outputs = await Promise.all(uniqueQueries.map((q) => this.retrieval.retrieve(q)));

    const chunkMap = new Map<string, RetrievedChunk>();
    let vectorCount = 0;
    let keywordCount = 0;
    let usedDims: number | null = null;
    let usedModel = outputs[0]?.embeddingModel || 'not-configured';
    let anyHybrid = false;
    let anyVector = false;
    let anyMmr = false;
    let anyCsBoost = false;

    for (const out of outputs) {
      vectorCount += out.vectorCandidateCount;
      keywordCount += out.keywordCandidateCount;
      if (out.embeddingDimensions) usedDims = out.embeddingDimensions;
      if (out.searchMode === 'hybrid-rrf') anyHybrid = true;
      if (out.searchMode === 'vector-only') anyVector = true;
      if (out.mmrApplied) anyMmr = true;
      if (out.caseStudyBoostApplied) anyCsBoost = true;

      for (const c of out.chunks) {
        const existing = chunkMap.get(c.id);
        if (!existing || c.rrfScore > existing.rrfScore) {
          chunkMap.set(c.id, c);
        }
      }
    }

    const merged = Array.from(chunkMap.values())
      .sort((a, b) => {
        const boostA = isOfficialPriorityCategory(a.category) ? 0.004 : 0;
        const boostB = isOfficialPriorityCategory(b.category) ? 0.004 : 0;
        return b.rrfScore + boostB - (a.rrfScore + boostA);
      })
      .slice(0, 8);

    const combinedRetrieval: RetrievalOutput = {
      chunks: merged,
      totalCandidates: outputs.reduce((acc, o) => acc + o.totalCandidates, 0),
      vectorCandidateCount: vectorCount,
      keywordCandidateCount: keywordCount,
      searchMode: anyHybrid ? 'hybrid-rrf' : anyVector ? 'vector-only' : 'keyword-only',
      retrievalLatencyMs: Date.now() - start,
      embeddingModel: usedModel,
      embeddingDimensions: usedDims,
      rrfK: APP_CONFIG.rag.rrfK,
      mmrApplied: anyMmr,
      caseStudyBoostApplied: anyCsBoost,
    };

    return this.formatSelected(merged, combinedRetrieval, uniqueQueries);
  }
}
