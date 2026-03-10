import { Module } from '@nestjs/common';
import { InterviewsService } from './interviews.service';
import { InterviewsController, GlobalInterviewsController } from './interviews.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [InterviewsController, GlobalInterviewsController],
  providers: [InterviewsService],
  exports: [InterviewsService],
})
export class InterviewsModule {}
