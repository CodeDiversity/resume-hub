import { IsString, IsArray, IsOptional, MaxLength, IsDefined, IsIn } from 'class-validator';
import { CoverLetterContentDto } from '../../cover-letter-templates/dto/cover-letter-content.dto';

export class RegenerateBlockDto {
  @IsString()
  @IsIn(['salutation', 'opening', 'body', 'closing', 'signature'])
  blockName: 'salutation' | 'opening' | 'body' | 'closing' | 'signature';

  @IsString()
  @MaxLength(5000)
  jobTitle: string;

  @IsString()
  @MaxLength(5000)
  company: string;

  @IsString()
  @MaxLength(10000)
  jobDescription: string;

  @IsDefined()
  templateBlocks: CoverLetterContentDto;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(500, { each: true })
  resumeBullets?: string[];

  /** Existing block content for context (to maintain tone consistency) */
  @IsOptional()
  @IsString()
  otherBlocksContext?: string;
}
