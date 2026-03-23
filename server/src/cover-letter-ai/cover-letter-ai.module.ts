import { Module } from '@nestjs/common';
import { CoverLetterAiController } from './cover-letter-ai.controller';
import { CoverLetterAiService } from './cover-letter-ai.service';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [AiModule],
  controllers: [CoverLetterAiController],
  providers: [CoverLetterAiService],
  exports: [CoverLetterAiService],
})
export class CoverLetterAiModule {}
