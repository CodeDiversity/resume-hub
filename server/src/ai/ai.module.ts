import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { OllamaResumeWriterService } from './ollama-resume-writer.service';

@Module({
  imports: [ConfigModule],
  providers: [OllamaResumeWriterService],
  exports: [OllamaResumeWriterService],
})
export class AiModule {}
