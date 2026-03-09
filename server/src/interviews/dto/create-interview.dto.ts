import { IsString, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { InterviewType, InterviewOutcome } from '@prisma/client';

export class CreateInterviewDto {
  @IsEnum(InterviewType)
  type: InterviewType;

  @IsString()
  interviewer: string;

  @IsDateString()
  scheduledDate: string;

  @IsOptional()
  @IsEnum(InterviewOutcome)
  outcome?: InterviewOutcome;

  @IsOptional()
  @IsString()
  notes?: string;
}
