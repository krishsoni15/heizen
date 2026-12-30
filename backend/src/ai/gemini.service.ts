import { Injectable, Logger } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';
import { APP_CONFIG, hasGeminiCredentials } from '../common/config';

export interface StreamTokenEvent {
  text: string;
  inputTokens?: number;
  outputTokens?: number;
}

export interface GenerateResult {
  text: string;
  inputTokens?: number;
  outputTokens?: number;
}

/**
 * Official Google Gemini SDK wrapper (@google/genai).
 * Uses server-side GEMINI_API_KEY only. Never simulates AI answers when unconfigured.
 */
@Injectable()
export class GeminiService {
  private readonly logger = new Logger(GeminiService.name);
  private client: GoogleGenAI | null = null;

  constructor() {
    if (hasGeminiCredentials()) {
      this.client = new GoogleGenAI({ apiKey: APP_CONFIG.geminiApiKey });
      this.logger.log(`Gemini SDK initialized (model=${APP_CONFIG.geminiModel}, embedding=${APP_CONFIG.geminiEmbeddingModel})`);
    } else {
      this.logger.warn('GEMINI_API_KEY is not set — Gemini LLM & embeddings require credentials.');
    }
  }

  isConfigured(): boolean {
    return this.client !== null;
  }

  private ensureClient(): GoogleGenAI {
    if (!this.client) {
      throw new Error('GEMINI_API_KEY is not configured. Add it to backend/.env to enable Gemini LLM and embeddings.');
    }
    return this.client;
  }

  /** Generate an embedding vector with fixed dimensions matching pgvector schema */
  async embedText(text: string): Promise<number[]> {
    const ai = this.ensureClient();
    const response = await ai.models.embedContent({
      model: APP_CONFIG.geminiEmbeddingModel,
      contents: text,
      config: {
        outputDimensionality: APP_CONFIG.embeddingDimensions,
      },
    });
    const values = response.embeddings?.[0]?.values;
    if (!values || values.length === 0) {
      throw new Error('Gemini returned an empty embedding vector.');
    }
    return values;
  }

  /** Batch embed chunks cleanly in groups of 25 to avoid 1-by-1 latency */
  async embedBatch(texts: string[]): Promise<number[][]> {
    if (texts.length === 0) return [];
    const ai = this.ensureClient();
    const vectors: number[][] = [];
    const batchSize = 25;

    for (let i = 0; i < texts.length; i += batchSize) {
      const slice = texts.slice(i, i + batchSize);
      const response = await ai.models.embedContent({
        model: APP_CONFIG.geminiEmbeddingModel,
        contents: slice,
        config: {
          outputDimensionality: APP_CONFIG.embeddingDimensions,
        },
      });
      const embeddings = response.embeddings || [];
      if (embeddings.length !== slice.length) {
        throw new Error(`Gemini batch embed mismatch: expected ${slice.length}, got ${embeddings.length}`);
      }
      for (const e of embeddings) {
        if (!e.values || e.values.length === 0) {
          throw new Error('Gemini returned an empty embedding vector in batch.');
        }
        vectors.push(e.values);
      }
    }

    return vectors;
  }

  /** Non-streaming text generation */
  async generate(systemPrompt: string, userPrompt: string, maxOutputTokens: number = APP_CONFIG.llm.maxOutputTokens): Promise<GenerateResult> {
    const ai = this.ensureClient();
    const response = await ai.models.generateContent({
      model: APP_CONFIG.geminiModel,
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: APP_CONFIG.llm.temperature,
        maxOutputTokens,
      },
    });

    const usage = response.usageMetadata;
    return {
      text: response.text || '',
      inputTokens: usage?.promptTokenCount,
      outputTokens: usage?.candidatesTokenCount,
    };
  }

  /**
   * Streaming text generation yielding chunks as they arrive from Gemini.
   * Automatically falls back to non-streaming generateContent if the upstream
   * SSE stream drops mid-chunk (e.g. "Incomplete JSON segment at the end").
   */
  async *generateStream(
    systemPrompt: string,
    contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }>,
    maxOutputTokens: number = APP_CONFIG.llm.maxOutputTokens,
  ): AsyncGenerator<StreamTokenEvent> {
    const ai = this.ensureClient();
    let emittedAnyText = false;

    try {
      const stream = await ai.models.generateContentStream({
        model: APP_CONFIG.geminiModel,
        contents,
        config: {
          systemInstruction: systemPrompt,
          temperature: APP_CONFIG.llm.temperature,
          maxOutputTokens,
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text || '';
        const usage = chunk.usageMetadata;
        if (text) emittedAnyText = true;
        if (text || usage) {
          yield {
            text,
            inputTokens: usage?.promptTokenCount,
            outputTokens: usage?.candidatesTokenCount,
          };
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.logger.warn(`Gemini stream interrupted (${msg.slice(0, 120)}) — retrying via non-streaming generateContent`);
      if (emittedAnyText) {
        // Stream already sent partial content; avoid duplicating text
        return;
      }
      const fallback = await ai.models.generateContent({
        model: APP_CONFIG.geminiModel,
        contents,
        config: {
          systemInstruction: systemPrompt,
          temperature: APP_CONFIG.llm.temperature,
          maxOutputTokens,
        },
      });
      const usage = fallback.usageMetadata;
      yield {
        text: fallback.text || '',
        inputTokens: usage?.promptTokenCount,
        outputTokens: usage?.candidatesTokenCount,
      };
    }
  }

  /** Structured JSON generation for intent classification and requirement extraction */
  async generateJson<T>(systemPrompt: string, userPrompt: string, maxOutputTokens = 600): Promise<T | null> {
    const ai = this.ensureClient();
    const response = await ai.models.generateContent({
      model: APP_CONFIG.geminiModel,
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0,
        maxOutputTokens,
        responseMimeType: 'application/json',
      },
    });

    const raw = (response.text || '').trim();
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      const match = raw.match(/\{[\s\S]*\}/);
      if (!match) return null;
      try {
        return JSON.parse(match[0]) as T;
      } catch {
        return null;
      }
    }
  }
}

