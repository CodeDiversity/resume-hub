import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { DataExportService } from './data-export.service';
import { UsersController } from './users.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [PrismaModule, AuthModule],
  providers: [UsersService, DataExportService],
  controllers: [UsersController],
  exports: [UsersService, DataExportService],
})
export class UsersModule {}
