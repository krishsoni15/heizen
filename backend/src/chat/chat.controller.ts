import { BadRequestException, Body, Controller, Get, Post, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { ChatService } from './chat.service';
import { ChatRequestDto } from './dto/chat.dto';
import { InMemoryRateLimiter, redactError, validateChatMessage } from '../common/validation';
import { APP_CONFIG } from '../common/config';
import { DatabaseService } from '../database/database.service';
import { GeminiService } from '../ai/gemini.service';

@Controller('api')
export class ChatController {
  private readonly rateLimiter = new InMemoryRateLimiter();

  constructor(
    private readonly chatService: ChatService,
    private readonly db: DatabaseService,
    private readonly gemini: GeminiService,
  ) {}

  @Get('health')
  getHealth() {
    const kb = this.db.getKnowledgeStats();
    return {
      status: 'ok',
      environment: APP_CONFIG.nodeEnv,
      isDev: APP_CONFIG.isDev,
      geminiConfigured: this.gemini.isConfigured(),
      geminiModel: APP_CONFIG.geminiModel,
      embeddingModel: APP_CONFIG.geminiEmbeddingModel,
      embeddingDimensions: APP_CONFIG.embeddingDimensions,
      storageMode: kb.storageMode,
      knowledgeBase: kb,
      timestamp: new Date().toISOString(),
    };
  }

  @Post('chat')
  async chat(@Body() body: ChatRequestDto, @Req() req: Request) {
    const ip = req.ip || req.socket?.remoteAddress || 'local';
    const rate = this.rateLimiter.check(`chat:${ip}`);
    if (!rate.allowed) {
      throw new BadRequestException(`Rate limit exceeded. Retry in ${rate.retryAfterSec}s.`);
    }

    const validation = validateChatMessage(body?.message);
    if (!validation.valid || !validation.value) {
      throw new BadRequestException(validation.error || 'Invalid message');
    }

    let reply = '';
    try {
      const result = await this.chatService.processStream(
        validation.value,
        body.history,
        {
          onToken: (delta) => {
            reply += delta;
          },
          onMeta: () => {},
        },
        body.conversationState,
        body.pageContext,
      );
      return {
        reply: result.reply || reply,
        citations: result.citations,
        telemetry: result.telemetry,
        requirements: result.requirements,
        conversationState: result.conversationState,
      };
    } catch (err) {
      throw new BadRequestException(redactError(err));
    }
  }

  @Post('chat/stream')
  async chatStream(@Body() body: ChatRequestDto, @Req() req: Request, @Res() res: Response) {
    const ip = req.ip || req.socket?.remoteAddress || 'local';
    const rate = this.rateLimiter.check(`stream:${ip}`);
    if (!rate.allowed) {
      res.status(429).json({ error: `Rate limit exceeded. Retry in ${rate.retryAfterSec}s.` });
      return;
    }

    const validation = validateChatMessage(body?.message);
    if (!validation.valid || !validation.value) {
      res.status(400).json({ error: validation.error || 'Invalid message' });
      return;
    }

    // Set Server-Sent Events (SSE) headers
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    const writeEvent = (event: string, data: unknown) => {
      if (res.writableEnded) return;
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    try {
      await this.chatService.processStream(
        validation.value,
        body.history,
        {
          onToken: (delta) => writeEvent('token', { delta }),
          onMeta: (meta) => writeEvent('meta', meta),
        },
        body.conversationState,
        body.pageContext,
      );
      writeEvent('done', { ok: true });
    } catch (err) {
      writeEvent('error', { message: redactError(err) });
    } finally {
      if (!res.writableEnded) res.end();
    }
  }
}

