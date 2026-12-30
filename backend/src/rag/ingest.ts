import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { IngestionService } from './ingestion.service';

async function bootstrap() {
  const force = process.argv.includes('--force');
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn', 'log'] });
  const ingestion = app.get(IngestionService);

  console.log(`\nStarting Heizen website ingestion${force ? ' (forced re-index)' : ''}...`);
  const stats = await ingestion.runIngestion(force);

  console.log('\n=== INGESTION COMPLETE ===');
  console.log(`Storage Mode:            ${stats.storageMode}`);
  console.log(`Embedding Status:        ${stats.embeddingStatus}`);
  console.log(`Pages Processed:         ${stats.pagesProcessed}`);
  console.log(`Duplicates Skipped:      ${stats.pagesSkippedDuplicate}`);
  console.log(`Chunks Generated:        ${stats.chunksGenerated}`);
  console.log(`Embeddings Created:      ${stats.embeddingsCreated}`);
  console.log(`Failed Pages:            ${stats.failedPages}`);
  console.log(`Duration:                ${(stats.durationMs / 1000).toFixed(2)}s`);
  if (stats.errors.length > 0) {
    console.log('\nErrors (first 10):');
    stats.errors.slice(0, 10).forEach((e) => console.log('  - ' + e));
  }
  console.log('');

  await app.close();
}

bootstrap().catch((err) => {
  console.error('Ingestion failed:', err);
  process.exit(1);
});

