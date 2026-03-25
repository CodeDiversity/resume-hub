import { Module } from '@nestjs/common';
import { SmartDefaultsService } from './smart-defaults.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [SmartDefaultsService],
  exports: [SmartDefaultsService],
})
export class SmartDefaultsModule {}
