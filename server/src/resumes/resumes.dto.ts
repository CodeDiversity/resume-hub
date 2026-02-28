import { IsString, IsOptional, IsArray, MaxLength, ValidateNested, ArrayMaxSize } from 'class-validator';
import { Type } from 'class-transformer';

class ResumeSectionDto {
  @IsString()
  @MaxLength(200)
  title: string;

  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(100)
  bulletIds: string[];
}

export class CreateResumeDto {
  @IsString()
  @MaxLength(200)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  jobId?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(100)
  selectedBullets?: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ResumeSectionDto)
  @ArrayMaxSize(50)
  sections?: ResumeSectionDto[];
}

export class UpdateResumeDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  jobId?: string | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(100)
  selectedBullets?: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ResumeSectionDto)
  @ArrayMaxSize(50)
  sections?: ResumeSectionDto[];
}
