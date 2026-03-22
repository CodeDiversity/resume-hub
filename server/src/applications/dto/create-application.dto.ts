import { IsString, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { ApplicationStage } from '@prisma/client';

export class CreateApplicationDto {
  @IsString()
  jobId: string;

  @IsString()
  @IsOptional()
  resumeId?: string;

  @IsString()
  @IsOptional()
  coverLetterId?: string;

  @IsEnum(ApplicationStage)
  stage: ApplicationStage;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsString()
  @IsOptional()
  hiringManager?: string;  // NEW: cover letter personalization (per D-08)

  @IsDateString()
  appliedDate: string;
}
