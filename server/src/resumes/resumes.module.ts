import { Module } from '@nestjs/common';
import { ResumesService } from './resumes.service';
import { ResumesController } from './resumes.controller';
import { PublicResumesController } from './public-resumes.controller';
import { ResumeAiController } from './resume-ai.controller';
import { ResumeAiService } from './resume-ai.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AiModule } from '../ai/ai.module';
import { JobsModule } from '../jobs/jobs.module';

@Module({
  imports: [PrismaModule, AiModule, JobsModule],
  providers: [ResumesService, ResumeAiService],
  controllers: [ResumesController, PublicResumesController, ResumeAiController],
  exports: [ResumesService],
})
export class ResumesModule {}
