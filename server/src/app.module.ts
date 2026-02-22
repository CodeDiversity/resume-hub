import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { LeadsModule } from './leads/leads.module';

@Module({
  imports: [PrismaModule, LeadsModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
