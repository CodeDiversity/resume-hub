import { Module } from '@nestjs/common';
import { ParserService } from './parser.service';
import { ParserController } from './parser.controller';
import { BulletsModule } from '../bullets/bullets.module';
import { ParserEngineModule } from './parser-engine.module';
import { AnalysisModule } from '../analysis/analysis.module';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [BulletsModule, ParserEngineModule, AnalysisModule, AiModule],
  providers: [ParserService],
  controllers: [ParserController],
  exports: [ParserService],
})
export class ParserModule {}
