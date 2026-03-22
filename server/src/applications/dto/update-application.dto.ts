import { IsString, IsOptional, IsEnum, IsDateString, IsDate } from 'class-validator';
import { ApplicationStage } from '@prisma/client';

export class UpdateApplicationDto {
  @IsString()
  @IsOptional()
  jobId?: string;

  @IsString()
  @IsOptional()
  resumeId?: string;

  @IsString()
  @IsOptional()
  coverLetterId?: string;

  @IsEnum(ApplicationStage)
  @IsOptional()
  stage?: ApplicationStage;

  @IsDate()
  @IsOptional()
  respondedAt?: Date;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsString()
  @IsOptional()
  hiringManager?: string;  // NEW: cover letter personalization (per D-08)

  @IsDateString()
  @IsOptional()
  appliedDate?: string;
}
