import { Module } from '@nestjs/common';
import { ResumesService } from './resumes.service';
import { ResumesController } from './resumes.controller';
import { PublicResumesController } from './public-resumes.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [ResumesService],
  controllers: [ResumesController, PublicResumesController],
  exports: [ResumesService],
})
export class ResumesModule {}
