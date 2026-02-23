import { Module } from '@nestjs/common';
import { ParserService } from './parser.service';
import { ParserController } from './parser.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { BulletsModule } from '../bullets/bullets.module';
import { JobsModule } from '../jobs/jobs.module';

@Module({
  imports: [PrismaModule, BulletsModule, JobsModule],
  providers: [ParserService],
  controllers: [ParserController],
  exports: [ParserService, JobsModule],
})
export class ParserModule {}
