import { IsString, MaxLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CoverLetterContentDto } from './cover-letter-content.dto';

export class CreateCoverLetterTemplateDto {
  @IsString()
  @MaxLength(200)
  name: string;

  @IsString()
  @MaxLength(100)
  category: string;

  @ValidateNested()
  @Type(() => CoverLetterContentDto)
  content: CoverLetterContentDto;
}