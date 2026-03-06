import { Module } from '@nestjs/common';
import { ParserService } from './parser.service';
import { ParserController } from './parser.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { BulletsModule } from '../bullets/bullets.module';
import { ParserEngineModule } from './parser-engine.module';

@Module({
  imports: [PrismaModule, BulletsModule, ParserEngineModule],
  providers: [ParserService],
  controllers: [ParserController],
  exports: [ParserService],
})
export class ParserModule {}
