import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { APP_INTERCEPTOR, APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { LeadsModule } from './leads/leads.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { BulletsModule } from './bullets/bullets.module';
import { JobsModule } from './jobs/jobs.module';
import { ParserModule } from './parser/parser.module';
import { ApplicationsModule } from './applications/applications.module';
import { InterviewsModule } from './interviews/interviews.module';
import { ResumesModule } from './resumes/resumes.module';
import { WorkHistoryModule } from './work-history/work-history.module';
import { ProjectsModule } from './projects/projects.module';
import { SkillsModule } from './skills/skills.module';
import { EducationModule } from './education/education.module';
import { TrainingModule } from './training/training.module';
import { HealthModule } from './health/health.module';
import { AiModule } from './ai/ai.module';
import { CoverLetterTemplatesModule } from './cover-letter-templates/cover-letter-templates.module';
import { CoverLetterAiModule } from './cover-letter-ai/cover-letter-ai.module';
import { SmartDefaultsModule } from './smart-defaults/smart-defaults.module';
import { LoggingInterceptor } from './common/logging.interceptor';
import { CorrelationIdMiddleware } from './common/correlation-id.middleware';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{
      ttl: 60000,
      limit: 60,
    }]),
    PrismaModule,
    HealthModule,
    LeadsModule,
    AuthModule,
    UsersModule,
    BulletsModule,
    JobsModule,
    ParserModule,
    ApplicationsModule,
    InterviewsModule,
    ResumesModule,
    WorkHistoryModule,
    ProjectsModule,
    SkillsModule,
    EducationModule,
    TrainingModule,
    AiModule,
    CoverLetterTemplatesModule,
    CoverLetterAiModule,
    SmartDefaultsModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CorrelationIdMiddleware).forRoutes('*');
  }
}
