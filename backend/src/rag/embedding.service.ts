import { Injectable } from '@nestjs/common';
import { GeminiService } from '../ai/gemini.service';
import { APP_CONFIG } from '../common/config';

@Injectable()
export class EmbeddingService {
  constructor(private readonly gemini: GeminiService) {}

  isConfigured(): boolean {
    return this.gemini.isConfigured();
  }

  getModelName(): string {
    return APP_CONFIG.geminiEmbeddingModel;
  }

  getDimensions(): number {
    return APP_CONFIG.embeddingDimensions;
  }

  async embedQuery(query: string): Promise<number[]> {
    return this.gemini.embedText(query);
  }

  async embedChunks(texts: string[]): Promise<number[][]> {
    return this.gemini.embedBatch(texts);
  }
}

