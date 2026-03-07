import { IsString, IsOptional, IsBoolean, IsArray, ValidateNested, MaxLength, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

export class ResumeSectionDto {
  @IsString()
  @MaxLength(200)
  title: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  bulletIds?: string[];

  @IsBoolean()
  @IsOptional()
  visible?: boolean;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  type?: string;
}

export class CreateResumeDto {
  @IsString()
  @MaxLength(200)
  name: string;

  @IsString()
  @MaxLength(255)
  @IsOptional()
  jobId?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  selectedBullets?: string[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ResumeSectionDto)
  @IsOptional()
  sections?: ResumeSectionDto[];
}

export class UpdateResumeDto {
  @IsString()
  @MaxLength(200)
  @IsOptional()
  name?: string;

  @IsString()
  @MaxLength(255)
  @IsOptional()
  jobId?: string | null;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  selectedBullets?: string[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ResumeSectionDto)
  @IsOptional()
  sections?: ResumeSectionDto[];

  @IsBoolean()
  @IsOptional()
  isPublic?: boolean;

  @IsString()
  @IsOptional()
  publicSlug?: string | null;
}

export class TogglePublicVisibilityDto {
  @IsBoolean()
  isPublic: boolean;
}
