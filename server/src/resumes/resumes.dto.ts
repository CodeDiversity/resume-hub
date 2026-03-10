import { IsString, IsOptional, IsBoolean, IsArray, ValidateNested, MaxLength, IsEnum, Matches } from 'class-validator';
import { Type } from 'class-transformer';
import {
  ALLOWED_TEMPLATE_IDS,
  ALLOWED_FONT_FAMILIES,
  DEFAULT_TEMPLATE_CONFIG,
} from '@shared/resume-template-config';

// Hex color regex pattern
const HEX_COLOR_REGEX = /^#(?:[0-9A-Fa-f]{6})$/;

export class ResumeTemplateConfigDto {
  @IsEnum(ALLOWED_TEMPLATE_IDS)
  @IsOptional()
  templateId?: string;

  @Matches(HEX_COLOR_REGEX, { message: 'themeColor must be a valid hex color (#RRGGBB)' })
  @IsOptional()
  themeColor?: string;

  @IsEnum(ALLOWED_FONT_FAMILIES)
  @IsOptional()
  fontFamily?: string;
}

export class ResumeSectionDto {
  @IsString()
  @MaxLength(200)
  title: string;

  @IsArray()
  @IsString({ each: true })
  bulletIds: string[];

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

  // Template configuration (optional for backward compatibility)
  @ValidateNested()
  @Type(() => ResumeTemplateConfigDto)
  @IsOptional()
  templateConfig?: ResumeTemplateConfigDto;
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
  isPublic: boolean;

  @IsString()
  @IsOptional()
  publicSlug?: string | null;

  // Template configuration (optional for backward compatibility)
  @ValidateNested()
  @Type(() => ResumeTemplateConfigDto)
  @IsOptional()
  templateConfig?: ResumeTemplateConfigDto;
}

export class TogglePublicVisibilityDto {
  @IsBoolean()
  isPublic: boolean;
}
