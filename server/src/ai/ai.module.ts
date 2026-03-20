import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { OllamaResumeWriterService } from './ollama-resume-writer.service';
import { JobExtractionService } from './job-extraction.service';

@Module({
  imports: [ConfigModule],
  providers: [OllamaResumeWriterService, JobExtractionService],
  exports: [OllamaResumeWriterService, JobExtractionService],
})
export class AiModule {}
