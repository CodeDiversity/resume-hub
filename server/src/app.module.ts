import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { LeadsModule } from './leads/leads.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { BulletsModule } from './bullets/bullets.module';
import { JobsModule } from './jobs/jobs.module';
import { ParserModule } from './parser/parser.module';
import { ApplicationsModule } from './applications/applications.module';
import { ResumesModule } from './resumes/resumes.module';
import { WorkHistoryModule } from './work-history/work-history.module';
import { ProjectsModule } from './projects/projects.module';
import { SkillsModule } from './skills/skills.module';
import { LoggingInterceptor } from './common/logging.interceptor';

@Module({
  imports: [PrismaModule, LeadsModule, AuthModule, UsersModule, BulletsModule, JobsModule, ParserModule, ApplicationsModule, ResumesModule, WorkHistoryModule, ProjectsModule, SkillsModule],
  controllers: [],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
  ],
})
export class AppModule { }
