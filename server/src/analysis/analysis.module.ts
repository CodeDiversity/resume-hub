import { Module } from '@nestjs/common';
import { BulletsModule } from '../bullets/bullets.module';
import { PrismaModule } from '../prisma/prisma.module';
import { ParserEngineModule } from '../parser/parser-engine.module';
import { JobAnalysisOrchestratorService } from './job-analysis-orchestrator.service';

@Module({
  imports: [PrismaModule, BulletsModule, ParserEngineModule],
  providers: [JobAnalysisOrchestratorService],
  exports: [JobAnalysisOrchestratorService],
})
export class AnalysisModule {}
