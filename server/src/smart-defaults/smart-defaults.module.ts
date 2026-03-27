import { Module } from '@nestjs/common';
import { SmartDefaultsService } from './smart-defaults.service';
import { SmartDefaultsController } from './smart-defaults.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [SmartDefaultsController],
  providers: [SmartDefaultsService],
  exports: [SmartDefaultsService],
})
export class SmartDefaultsModule {}
