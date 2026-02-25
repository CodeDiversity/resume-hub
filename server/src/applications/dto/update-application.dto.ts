import { IsString, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { ApplicationStage } from '@prisma/client';

export class UpdateApplicationDto {
  @IsString()
  @IsOptional()
  jobId?: string;

  @IsString()
  @IsOptional()
  resumeId?: string;

  @IsEnum(ApplicationStage)
  @IsOptional()
  stage?: ApplicationStage;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsDateString()
  @IsOptional()
  appliedDate?: string;
}
