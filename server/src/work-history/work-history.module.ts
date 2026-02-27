import { Module } from '@nestjs/common';
import { WorkHistoryService } from './work-history.service';
import { WorkHistoryController } from './work-history.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [WorkHistoryService],
  controllers: [WorkHistoryController],
  exports: [WorkHistoryService],
})
export class WorkHistoryModule {}
