import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { AiModule } from './ai/ai.module';
import { RagModule } from './rag/rag.module';
import { LeadsModule } from './leads/leads.module';
import { ChatModule } from './chat/chat.module';
import { DiagnosticModule } from './diagnostic/diagnostic.module';
import { ArchitectureModule } from './architecture/architecture.module';

@Module({
  imports: [DatabaseModule, AiModule, RagModule, DiagnosticModule, LeadsModule, ChatModule, ArchitectureModule],
})
export class AppModule {}

