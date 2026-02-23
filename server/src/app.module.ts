import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { LeadsModule } from './leads/leads.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { BulletsModule } from './bullets/bullets.module';
import { JobsModule } from './jobs/jobs.module';
import { ParserModule } from './parser/parser.module';

@Module({
  imports: [PrismaModule, LeadsModule, AuthModule, UsersModule, BulletsModule, JobsModule, ParserModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
