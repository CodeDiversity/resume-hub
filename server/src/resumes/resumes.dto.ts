import { IsString, IsOptional, IsBoolean, IsArray, ValidateNested, MaxLength, IsEnum, Matches } from 'class-validator';
import { Type } from 'class-transformer';
import {
  ALLOWED_TEMPLATE_IDS,
  ALLOWED_FONT_FAMILIES,
  TemplateId,
  FontFamily,
} from '@shared/resume-template-config';

// Hex color regex pattern
const HEX_COLOR_REGEX = /^#(?:[0-9A-Fa-f]{6})$/;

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
  @IsEnum(ALLOWED_TEMPLATE_IDS)
  @IsOptional()
  templateId?: TemplateId;

  @Matches(HEX_COLOR_REGEX, { message: 'themeColor must be a valid hex color (#RRGGBB)' })
  @IsOptional()
  themeColor?: string;

  @IsEnum(ALLOWED_FONT_FAMILIES)
  @IsOptional()
  fontFamily?: FontFamily;

  // Header fields
  @IsString()
  @MaxLength(200)
  @IsOptional()
  headerDisplayName?: string | null;

  @IsString()
  @MaxLength(200)
  @IsOptional()
  headerTitle?: string | null;

  @IsString()
  @MaxLength(255)
  @IsOptional()
  headerEmail?: string | null;

  @IsString()
  @MaxLength(50)
  @IsOptional()
  headerPhone?: string | null;

  @IsString()
  @MaxLength(255)
  @IsOptional()
  headerLinkedIn?: string | null;

  @IsString()
  @MaxLength(255)
  @IsOptional()
  headerWebsite?: string | null;

  @IsString()
  @MaxLength(255)
  @IsOptional()
  headerLocation?: string | null;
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
  @IsEnum(ALLOWED_TEMPLATE_IDS)
  @IsOptional()
  templateId?: TemplateId;

  @Matches(HEX_COLOR_REGEX, { message: 'themeColor must be a valid hex color (#RRGGBB)' })
  @IsOptional()
  themeColor?: string;

  @IsEnum(ALLOWED_FONT_FAMILIES)
  @IsOptional()
  fontFamily?: FontFamily;

  // Header fields
  @IsString()
  @MaxLength(200)
  @IsOptional()
  headerDisplayName?: string | null;

  @IsString()
  @MaxLength(200)
  @IsOptional()
  headerTitle?: string | null;

  @IsString()
  @MaxLength(255)
  @IsOptional()
  headerEmail?: string | null;

  @IsString()
  @MaxLength(50)
  @IsOptional()
  headerPhone?: string | null;

  @IsString()
  @MaxLength(255)
  @IsOptional()
  headerLinkedIn?: string | null;

  @IsString()
  @MaxLength(255)
  @IsOptional()
  headerWebsite?: string | null;

  @IsString()
  @MaxLength(255)
  @IsOptional()
  headerLocation?: string | null;
}

export class TogglePublicVisibilityDto {
  @IsBoolean()
  isPublic: boolean;
}
