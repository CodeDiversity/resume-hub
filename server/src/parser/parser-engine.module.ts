import { Module } from '@nestjs/common';
import { ParserEngineService } from './parser-engine.service';

@Module({
  providers: [ParserEngineService],
  exports: [ParserEngineService],
})
export class ParserEngineModule {}
