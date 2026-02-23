import { Module } from '@nestjs/common';
import { BulletsService } from './bullets.service';
import { BulletsController } from './bullets.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [BulletsService],
  controllers: [BulletsController],
  exports: [BulletsService],
})
export class BulletsModule {}
