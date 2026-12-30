import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import express from 'express';
import { AppModule } from './app.module';
import { APP_CONFIG } from './common/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { logger: ['log', 'warn', 'error'] });

  // Restrict payload size to prevent abuse
  app.use(express.json({ limit: '100kb' }));

  // Restricted CORS for local dev and deployed Vercel origin
  const allowedOrigins = new Set([
    APP_CONFIG.frontendUrl,
    'http://localhost:8080',
    'http://127.0.0.1:8080',
    'http://localhost:3001',
    'http://127.0.0.1:3001',
  ]);
  if (process.env.VERCEL_URL) {
    allowedOrigins.add(`https://${process.env.VERCEL_URL}`);
  }
  app.enableCors({
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
    credentials: false,
  });

  await app.listen(APP_CONFIG.port, '127.0.0.1');
  console.log(`\nHeizen AI NestJS backend listening on http://127.0.0.1:${APP_CONFIG.port}`);
  console.log(`Environment: ${APP_CONFIG.nodeEnv} | Admin API: ${APP_CONFIG.isDev ? 'ENABLED (localhost only)' : 'DISABLED'}\n`);
}

bootstrap().catch((err) => {
  console.error('Failed to start backend:', err);
  process.exit(1);
});
