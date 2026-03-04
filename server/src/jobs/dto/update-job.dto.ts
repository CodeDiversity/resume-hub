import { IsString, IsOptional, IsEnum, IsDateString, MaxLength, IsUrl, IsArray } from 'class-validator';

export class UpdateJobDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  company?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  location?: string;

  @IsOptional()
  @IsEnum(['REMOTE', 'HYBRID', 'ONSITE'])
  remoteStatus?: 'REMOTE' | 'HYBRID' | 'ONSITE';

  @IsOptional()
  @IsString()
  @MaxLength(50000)
  jobDescription?: string;

  @IsOptional()
  @IsUrl()
  @MaxLength(2000)
  jobUrl?: string;

  @IsOptional()
  @IsDateString()
  dateFound?: string;

  @IsOptional()
  @IsArray()
  keywords?: any[];
}
