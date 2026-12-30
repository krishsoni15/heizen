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
}

@Injectable()
export class RagService {
  constructor(private readonly retrieval: RetrievalService) {}

  async runPipeline(query: string): Promise<FormattedContext> {
    const retrieval = await this.retrieval.retrieve(query);
    const selected: RetrievedChunk[] = retrieval.chunks;

    const grounded = selected.length >= APP_CONFIG.rag.minContextChunksForGrounding;

    const citations = selected.map((chunk, idx) => ({
      index: idx + 1,
      title: chunk.title,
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
          `[Source ${idx + 1}] Title: ${chunk.title}\nHeading: ${chunk.heading || 'General'}\nURL: ${chunk.sourceUrl}\nContent:\n${chunk.content}`,
      )
      .join('\n\n---\n\n');

    return {
      contextText,
      citations,
      grounded,
      retrieval,
    };
  }
}

