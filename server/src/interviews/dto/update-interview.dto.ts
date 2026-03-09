import { IsString, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { InterviewType, InterviewOutcome } from '@prisma/client';

export class UpdateInterviewDto {
  @IsOptional()
  @IsEnum(InterviewType)
  type?: InterviewType;

  @IsOptional()
  @IsString()
  interviewer?: string;

  @IsOptional()
  @IsDateString()
  scheduledDate?: string;

  @IsOptional()
  @IsEnum(InterviewOutcome)
  outcome?: InterviewOutcome;

  @IsOptional()
  @IsString()
  notes?: string;
}
