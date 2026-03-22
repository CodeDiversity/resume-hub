import { IsString, IsOptional, MaxLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CoverLetterContentDto } from './cover-letter-content.dto';

export class UpdateCoverLetterTemplateDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  category?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => CoverLetterContentDto)
  content?: CoverLetterContentDto;
}