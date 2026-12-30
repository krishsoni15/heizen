import { Module } from '@nestjs/common';
import { EmbeddingService } from './embedding.service';
import { IngestionService } from './ingestion.service';
import { RetrievalService } from './retrieval.service';
import { RagService } from './rag.service';

@Module({
  providers: [EmbeddingService, IngestionService, RetrievalService, RagService],
  exports: [EmbeddingService, IngestionService, RetrievalService, RagService],
})
export class RagModule {}

