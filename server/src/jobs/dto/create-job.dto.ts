import { IsString, IsOptional, IsEnum, IsDateString } from 'class-validator';

export class CreateJobDto {
  @IsString()
  company: string;

  @IsString()
  title: string;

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
