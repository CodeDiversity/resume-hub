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

  @IsDateString()
  @IsOptional()
  appliedDate?: string;
}
