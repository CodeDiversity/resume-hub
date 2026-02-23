import { IsString, IsOptional, IsEnum, IsDateString } from 'class-validator';

export class UpdateJobDto {
  @IsOptional()
  @IsString()
  company?: string;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsEnum(['REMOTE', 'HYBRID', 'ONSITE'])
  remoteStatus?: 'REMOTE' | 'HYBRID' | 'ONSITE';

  @IsOptional()
  @IsString()
  jobDescription?: string;

  @IsOptional()
  @IsString()
  jobUrl?: string;

  @IsOptional()
  @IsDateString()
  dateFound?: string;
}
