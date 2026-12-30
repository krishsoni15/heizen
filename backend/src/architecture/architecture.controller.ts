import { ForbiddenException, Get, Controller, Req } from '@nestjs/common';
import type { Request } from 'express';
import fs from 'fs';
import path from 'path';
import { APP_CONFIG } from '../common/config';
import { DatabaseService } from '../database/database.service';
import { GeminiService } from '../ai/gemini.service';

@Controller('api/architecture')
export class ArchitectureController {
  constructor(
    private readonly db: DatabaseService,
    private readonly gemini: GeminiService,
  ) {}

  private assertLocalDev(req: Request): void {
    if (!APP_CONFIG.isDev) {
      throw new ForbiddenException('Explore Architecture is only available in local development mode.');
    }
    const remote = req.socket?.remoteAddress || '';
    const isLocal = remote === '127.0.0.1' || remote === '::1' || remote === '::ffff:127.0.0.1' || remote === '';
    if (!isLocal) {
      throw new ForbiddenException('Explore Architecture is restricted to localhost.');
    }
  }

  /**
   * Safe allowlisted metadata endpoint for the Explore Architecture dashboard.
   * NEVER exposes API keys, secrets, environment credentials, or private customer leads.
   */
  @Get('meta')
  getMetadata(@Req() req: Request) {
    this.assertLocalDev(req);

    const kb = this.db.getKnowledgeStats();

    // Read safe non-sensitive aggregate stats & one public website chunk example
    let categories: Record<string, number> = {};
    let sampleChunks: Array<{ title: string; heading: string | null; content: string; sourceUrl: string; embeddingPreview: number[] | null }> = [];
    let updatedAt: string | null = null;
    let totalDocuments = kb.documents;
    let totalChunks = kb.chunks;
    let embeddedChunks = kb.embeddedChunks;

    const knowledgePath = path.join(APP_CONFIG.localDataDir, 'knowledge_store.json');
    try {
      if (fs.existsSync(knowledgePath)) {
        const raw = JSON.parse(fs.readFileSync(knowledgePath, 'utf8'));
        updatedAt = raw.updatedAt || null;
        const docs = Array.isArray(raw.documents) ? raw.documents : [];
        const chunks = Array.isArray(raw.chunks) ? raw.chunks : [];
        totalDocuments = docs.length;
        totalChunks = chunks.length;
        embeddedChunks = 0;

        for (const c of chunks) {
          const cat = c.metadata?.category || 'page';
          categories[cat] = (categories[cat] || 0) + 1;
          if (Array.isArray(c.embedding) && c.embedding.length > 0) embeddedChunks++;
        }

        // Grab two consecutive public homepage chunks to visualize real overlap
        const homepageChunks = chunks.filter((c: { source_url?: string; content?: string }) =>
          c.source_url === 'https://www.heizen.work/' && typeof c.content === 'string' && c.content.length > 100,
        );
        sampleChunks = homepageChunks.slice(0, 2).map((c: { title?: string; heading?: string | null; content: string; source_url: string; embedding?: number[] }) => ({
          title: c.title || 'Homepage',
          heading: c.heading || null,
          content: c.content.slice(0, 600),
          sourceUrl: c.source_url,
          embeddingPreview: Array.isArray(c.embedding)
            ? c.embedding.slice(0, 8).map((v) => Number(v.toFixed(5)))
            : null,
        }));
      }
    } catch {}

    // Safely read installed versions from package.json
    let backendDeps: Record<string, string> = {};
    let widgetDeps: Record<string, string> = {};
    try {
      const bPkg = JSON.parse(fs.readFileSync(path.join(APP_CONFIG.websiteDir, 'backend', 'package.json'), 'utf8'));
      backendDeps = { ...(bPkg.dependencies || {}), ...(bPkg.devDependencies || {}) };
    } catch {}
    try {
      const wPkg = JSON.parse(fs.readFileSync(path.join(APP_CONFIG.websiteDir, 'widget', 'package.json'), 'utf8'));
      widgetDeps = { ...(wPkg.dependencies || {}), ...(wPkg.devDependencies || {}) };
    } catch {}

    return {
      environment: APP_CONFIG.nodeEnv,
      storageMode: kb.storageMode,
      geminiConfigured: this.gemini.isConfigured(),
      config: {
        llmProvider: 'Google Gemini (@google/genai)',
        llmModel: APP_CONFIG.geminiModel,
        embeddingModel: APP_CONFIG.geminiEmbeddingModel,
        embeddingDimensions: APP_CONFIG.embeddingDimensions,
        temperature: APP_CONFIG.llm.temperature,
        topP: 'Provider default',
        topK: 'Provider default',
        maxOutputTokens: APP_CONFIG.llm.maxOutputTokens,
        chunkSizeTokens: APP_CONFIG.rag.targetChunkTokens,
        chunkOverlapTokens: APP_CONFIG.rag.chunkOverlapTokens,
        vectorCandidates: APP_CONFIG.rag.vectorCandidates,
        keywordCandidates: APP_CONFIG.rag.keywordCandidates,
        finalTopChunks: APP_CONFIG.rag.finalTopChunks,
        rrfK: APP_CONFIG.rag.rrfK,
        vectorSimilarityThreshold: APP_CONFIG.rag.vectorSimilarityThreshold,
        keywordScoreThreshold: APP_CONFIG.rag.keywordScoreThreshold,
        memoryWindowMessages: APP_CONFIG.llm.conversationMemoryLimit,
        streamingMethod: 'Server-Sent Events (SSE) over fetch ReadableStream',
        rateLimit: `${APP_CONFIG.security.rateLimitMaxRequests} req / ${APP_CONFIG.security.rateLimitWindowMs / 1000}s per IP`,
        mmrLambda: 0.72,
      },
      knowledgeBase: {
        totalDocuments,
        totalChunks,
        embeddedChunks,
        embeddingModel: kb.embeddingModel || APP_CONFIG.geminiEmbeddingModel,
        embeddingDimensions: kb.embeddingDimensions || APP_CONFIG.embeddingDimensions,
        categories,
        updatedAt,
        sampleChunks,
      },
      dependencies: {
        backend: backendDeps,
        widget: widgetDeps,
      },
    };
  }
}

