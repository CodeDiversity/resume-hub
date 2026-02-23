import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { LeadsModule } from './leads/leads.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { BulletsModule } from './bullets/bullets.module';

@Module({
  imports: [PrismaModule, LeadsModule, AuthModule, UsersModule, BulletsModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
